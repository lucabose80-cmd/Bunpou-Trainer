import {
  ADJ_FORM_LABELS,
  CONJUGATION_ADJS,
  CONJUGATION_VERBS,
  ConjugationAdjItem,
  ConjugationVerbItem,
  VERB_FORM_LABELS,
} from '../data/conjugationBank';
import { FORM_LESSONS, FORM_LESSON_BY_ID, FormId } from '../data/formLessons';
import { GrammarProgress, JlptLevel } from '../types/grammar';
import { AdjForm, ConjugatedSurface, conjugateAdj, conjugateVerb, VerbForm } from './japaneseConjugator';
import { shuffle } from './random';
import { compareReviewAge, getGrammarProgress, isGrammarDue } from './sessionEngine';
import { formIntroId } from './verbForms';
import { normalizeWrittenWord } from './vocabWriting';

/** From this level on (of 5) a form is written; before that it is picked from choices. */
export const FORM_WRITING_STAGE = 2;
/** Irregular words are few, but they are what goes wrong, so they get this share of the questions. */
const EXCEPTION_SHARE = 0.5;
const CHOICES = 4;

export interface FormExplanation {
  /** German with ruby. */
  textDe: string;
  isException: boolean;
}

export interface DrillQuestion {
  lesson: FormId;
  form: VerbForm | AdjForm;
  level: JlptLevel;
  targetLabel: string;
  base: ConjugatedSurface;
  meaningDe: string;
  kindLabel: string;
  answer: ConjugatedSurface;
  choices: ConjugatedSurface[];
  written: boolean;
  /** Also right when written, for example 食べれる. */
  alsoAccepted: string[];
  explanation: FormExplanation;
}

const surface = (dict: string, kana: string, ruby: string): ConjugatedSurface => ({ dict, kana, ruby });
const withEnding = (w: ConjugatedSurface, drop: number, ending: string) =>
  surface(...([w.dict, w.kana, w.ruby].map((t) => t.slice(0, t.length - drop) + ending) as [string, string, string]));

const E_OR_I_RU = /[いきぎしじちにひびみりえけげせぜてでねへべめれ]る$/;
/** 帰る, 入る …: sound like ru-verbs, but are u-verbs. */
const looksLikeRuVerb = (v: ConjugationVerbItem) => v.verbClass === 'godan' && E_OR_I_RU.test(v.kana);

/** Forms of u-verbs built on the a-row, where う becomes わ. */
const A_ROW_FORMS: VerbForm[] = ['nai', 'nakatta', 'nakute', 'nakereba', 'passive', 'causative', 'causativePassive'];
const ARU_FORMS: VerbForm[] = ['nai', 'nakatta', 'nakute', 'nakereba'];

export function explainVerbForm(verb: ConjugationVerbItem, form: VerbForm): FormExplanation {
  const answer = conjugateVerb(verb, form);
  const note = verb.noteDe ? ` ${verb.noteDe}` : '';
  const exception = (textDe: string): FormExplanation => ({ textDe: textDe + note, isException: true });
  const regular = (textDe: string): FormExplanation => ({ textDe: textDe + note, isException: Boolean(verb.noteDe) });

  if (verb.verbClass === 'suru') {
    const suruForm = conjugateVerb({ dict: 'する', kana: 'する', ruby: 'する', verbClass: 'suru' }, form).kana;
    if (form === 'ba') return exception('する bildet die ば-Form ausnahmsweise ganz normal: る → れば.');
    return exception(
      verb.dict === 'する'
        ? `Unregelmäßig: する → ${suruForm}.`
        : `Verben mit する gehen immer wie する selbst, und das ist unregelmäßig: する → ${suruForm}.`,
    );
  }
  if (verb.verbClass === 'kuru') {
    if (form === 'ba') return exception('来[く]る bildet die ば-Form ausnahmsweise ganz normal, die Lesung bleibt く.');
    return exception(`Unregelmäßig: 来[く]る → ${answer.ruby}. In dieser Form liest du ${answer.kana[0]} statt く.`);
  }
  if (verb.verbClass === 'ichidan') {
    const ending = answer.kana.slice(verb.kana.length - 1);
    const short =
      form === 'potential' ? ` Im Alltag hörst du auch ${withEnding(verb, 1, 'れる').ruby}, in Prüfungen gilt die lange Form.` : '';
    return regular(`ru-Verb: る fällt weg, ${ending} kommt dran.${short}`);
  }

  const last = verb.kana.slice(-1);
  if (verb.kana === 'ある' && ARU_FORMS.includes(form)) {
    return exception(
      form === 'nai'
        ? 'Ausnahme: Die Verneinung von ある ist einfach ない.'
        : `Ausnahme: Die Verneinung von ある ist einfach ない, daraus wird ${answer.kana}.`,
    );
  }
  const change = `${last} → ${answer.kana.slice(verb.kana.length - 1)}`;
  const long =
    form === 'causativePassive' && last !== 'す'
      ? ` Die lange Form ${withEnding(answer, 3, 'せられる').ruby} ist auch richtig.`
      : '';
  if (verb.dict === '行く' && (form === 'te' || form === 'ta')) {
    return exception(`Ausnahme: Andere Verben auf く bekommen ${form === 'te' ? 'いて' : 'いた'}, nur bei 行[い]く heißt es ${change}.`);
  }
  if (looksLikeRuVerb(verb)) {
    return exception(`Ausnahme: ${verb.ruby} sieht aus wie ein ru-Verb, ist aber ein u-Verb. Deshalb ${change}.${long}`);
  }
  if (last === 'う' && A_ROW_FORMS.includes(form)) {
    return exception(`Aufpassen bei u-Verben auf う: Hier wird う zu わ, nicht zu あ: ${change}.${long}`);
  }
  if (last === 'す' && form === 'causativePassive') {
    return exception(`Aufpassen: Verben auf す bekommen immer die lange Form: ${change}.`);
  }
  return regular(`u-Verb auf ${last}: ${change}.${long}`);
}

export function explainAdjForm(adj: ConjugationAdjItem, form: AdjForm): FormExplanation {
  const answer = conjugateAdj(adj, form);
  if (adj.dict === 'いい') {
    return { textDe: `Ausnahme: いい wird mit よ gebeugt, also ${answer.kana}.`, isException: true };
  }
  const note = adj.noteDe ? ` ${adj.noteDe}` : '';
  if (adj.adjClass === 'i') {
    const ending = answer.kana.slice(adj.kana.length - 1);
    return { textDe: `い-Adjektiv: い fällt weg, ${ending} kommt dran.${note}`, isException: Boolean(note) };
  }
  const ending = answer.kana.slice(adj.kana.length);
  return adj.kana.endsWith('い')
    ? {
        textDe: `Ausnahme: ${adj.ruby} endet auf い, ist aber ein な-Adjektiv. Das い bleibt, ${ending} kommt dran.`,
        isException: true,
      }
    : { textDe: `な-Adjektiv: Das Wort bleibt gleich, ${ending} kommt dran.`, isException: false };
}

const TE_ENDINGS = ['って', 'んで', 'いて', 'して'];
const TA_ENDINGS = ['った', 'んだ', 'いた', 'した'];

/** What comes out if the rule of another verb group is used; for an exception, its own trap is the first one. */
export function typicalVerbMistakes(verb: ConjugationVerbItem, form: VerbForm): ConjugatedSurface[] {
  const mistakes: ConjugatedSurface[] = [];
  if (verb.kana === 'ある' && ARU_FORMS.includes(form)) {
    mistakes.push(withEnding(verb, 1, `ら${conjugateVerb(verb, form).kana}`));
  }
  if (verb.dict.endsWith('う') && A_ROW_FORMS.includes(form)) {
    const right = conjugateVerb(verb, form);
    mistakes.push(withEnding(verb, 1, `あ${right.kana.slice(verb.kana.length)}`));
  }
  if (verb.dict === '行く' && (form === 'te' || form === 'ta')) mistakes.push(withEnding(verb, 1, form === 'te' ? 'いて' : 'いた'));
  if (looksLikeRuVerb(verb)) mistakes.push(conjugateVerb({ ...verb, verbClass: 'ichidan' }, form));
  if (verb.verbClass === 'godan' && (form === 'te' || form === 'ta')) {
    mistakes.push(...(form === 'te' ? TE_ENDINGS : TA_ENDINGS).map((ending) => withEnding(verb, 1, ending)));
  }
  if (verb.verbClass !== 'ichidan') mistakes.push(conjugateVerb({ ...verb, verbClass: 'ichidan' }, form));
  // 起きれる is common in spoken Japanese, so it must not count as wrong.
  if (verb.dict.endsWith('る') && verb.verbClass !== 'godan' && form !== 'potential') {
    mistakes.push(conjugateVerb({ ...verb, verbClass: 'godan' }, form));
  }
  return mistakes;
}

const I_ENDINGS: Partial<Record<AdjForm, string>> = {
  negative: 'くない', past: 'かった', pastNegative: 'くなかった', te: 'くて', adverb: 'く', ba: 'ければ',
};

function typicalAdjMistakes(adj: ConjugationAdjItem, form: AdjForm): ConjugatedSurface[] {
  const ending = I_ENDINGS[form];
  if (!ending) return [];
  if (adj.adjClass === 'na') {
    // きれい: きれくない as well as きれいくない.
    return [withEnding(adj, 0, ending), ...(adj.dict.endsWith('い') ? [withEnding(adj, 1, ending)] : [])];
  }
  const mistakes = form === 'ba' ? [] : [conjugateAdj({ ...adj, adjClass: 'na' }, form)];
  return adj.dict === 'いい' ? [withEnding(adj, 1, ending), ...mistakes] : mistakes;
}

/** Other right answers next to the one that is shown. */
function alsoRightVerb(verb: ConjugationVerbItem, form: VerbForm, answer: ConjugatedSurface): string[] {
  const both = (w: ConjugatedSurface) => [w.dict, w.kana];
  if (form === 'potential' && (verb.verbClass === 'ichidan' || verb.verbClass === 'kuru')) return both(withEnding(answer, 3, 'れる'));
  if (form === 'causativePassive' && verb.verbClass === 'godan' && !verb.dict.endsWith('す')) return both(withEnding(answer, 3, 'せられる'));
  return [];
}

function alsoRightAdj(adj: ConjugationAdjItem, form: AdjForm, answer: ConjugatedSurface): string[] {
  const endings: Partial<Record<AdjForm, [number, string][]>> =
    adj.adjClass === 'i'
      ? {
          negative: [[0, 'です'], [2, 'ありません']],
          past: [[0, 'です']],
          pastNegative: [[0, 'です'], [4, 'ありませんでした']],
        }
      : {
          negative: [[0, 'です'], [4, 'ではない'], [4, 'ではないです'], [2, 'ありません'], [4, 'ではありません']],
          past: [[3, 'でした']],
          pastNegative: [[0, 'です'], [6, 'ではなかった'], [6, 'ではなかったです'], [4, 'ありませんでした'], [6, 'ではありませんでした']],
          ba: [[0, 'ば']],
        };
  return (endings[form] ?? []).flatMap(([drop, ending]) => {
    const w = withEnding(answer, drop, ending);
    return [w.dict, w.kana];
  });
}

/** Mixed, but the trap of an exception stays in front, so it is always among the choices. */
export function orderMistakes(mistakes: ConjugatedSurface[], isException: boolean, random: () => number): ConjugatedSurface[] {
  return isException ? [...mistakes.slice(0, 1), ...shuffle(mistakes.slice(1), random)] : shuffle(mistakes, random);
}

/** Up to `count` wrong forms that differ from the answer and from each other, in kanji and in kana. */
export function pickWrongForms(
  answer: ConjugatedSurface,
  candidates: ConjugatedSurface[],
  count: number,
  taboo: string[] = [],
): ConjugatedSurface[] {
  const wrong: ConjugatedSurface[] = [];
  for (const c of candidates) {
    if (wrong.length >= count) break;
    // 来[く]て and 来[き]て look the same as soon as the kanji is learned.
    const isNew = [answer, ...wrong].every((w) => w.kana !== c.kana && w.dict !== c.dict);
    if (isNew && !taboo.includes(c.kana)) wrong.push(c);
  }
  return wrong;
}

export interface DrillOptions {
  /** N5 asks only N5 forms of N5 words, N4 only N4 forms, but of all words. */
  level: 'all' | JlptLevel;
  stage: number;
  /** Words (dictionary form) that were just asked. */
  avoid?: ReadonlySet<string>;
  exception?: boolean;
}

/** One question about a form of the lesson, half of them about an exception if there is one. */
export function buildFormQuestion(
  lesson: FormId,
  { level, stage, avoid, exception }: DrillOptions,
  random: () => number,
): DrillQuestion {
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];
  type Candidate =
    | { kind: 'verb'; word: ConjugationVerbItem; form: VerbForm; labelDe: string; explanation: FormExplanation }
    | { kind: 'adj'; word: ConjugationAdjItem; form: AdjForm; labelDe: string; explanation: FormExplanation };
  const fits = (word: { level: JlptLevel }) => level !== 'N5' || word.level === 'N5';
  const verbLabels = VERB_FORM_LABELS.filter((f) => f.lesson === lesson);
  const adjLabels = ADJ_FORM_LABELS.filter((f) => f.lesson === lesson);
  const label = pick<{ kind: 'verb'; f: (typeof verbLabels)[number] } | { kind: 'adj'; f: (typeof adjLabels)[number] }>([
    ...verbLabels.map((f) => ({ kind: 'verb' as const, f })),
    ...adjLabels.map((f) => ({ kind: 'adj' as const, f })),
  ]);
  const all: Candidate[] =
    label.kind === 'verb'
      ? CONJUGATION_VERBS.filter((w) => fits(w) && !w.skip?.includes(lesson)).map((word) => ({
          kind: 'verb', word, form: label.f.form, labelDe: label.f.labelDe, explanation: explainVerbForm(word, label.f.form),
        }))
      : CONJUGATION_ADJS.filter(fits).map((word) => ({
          kind: 'adj', word, form: label.f.form, labelDe: label.f.labelDe, explanation: explainAdjForm(word, label.f.form),
        }));
  const fresh = all.filter((c) => !avoid?.has(c.word.dict));
  const wantException = exception ?? random() < EXCEPTION_SHARE;
  const kind = fresh.filter((c) => c.explanation.isException === wantException);
  const chosen = pick(kind.length > 0 ? kind : fresh.length > 0 ? fresh : all);

  const { word } = chosen;
  let answer: ConjugatedSurface;
  let alsoAccepted: string[];
  let mistakes: ConjugatedSurface[];
  let others: ConjugatedSurface[];
  let kindLabel: string;
  const isN4 = (id: FormId) => FORM_LESSON_BY_ID.get(id)!.level === 'N4';
  const isN4Lesson = isN4(lesson);
  if (chosen.kind === 'verb') {
    const verb = chosen.word;
    answer = conjugateVerb(verb, chosen.form);
    alsoAccepted = alsoRightVerb(verb, chosen.form, answer);
    mistakes = typicalVerbMistakes(verb, chosen.form);
    others = VERB_FORM_LABELS.filter((f) => !verb.skip?.includes(f.lesson) && (isN4Lesson || !isN4(f.lesson))).map((f) =>
      conjugateVerb(verb, f.form),
    );
    kindLabel = verb.verbClass === 'ichidan' ? 'ru-Verb' : verb.verbClass === 'godan' ? 'u-Verb' : 'unregelmäßig';
  } else {
    const adj = chosen.word;
    answer = conjugateAdj(adj, chosen.form);
    alsoAccepted = alsoRightAdj(adj, chosen.form, answer);
    mistakes = typicalAdjMistakes(adj, chosen.form);
    others = ADJ_FORM_LABELS.map((f) => conjugateAdj(adj, f.form));
    kindLabel = adj.adjClass === 'i' ? 'い-Adjektiv' : 'な-Adjektiv';
  }
  const typical = pickWrongForms(answer, orderMistakes(mistakes, chosen.explanation.isException, random), 2, alsoAccepted);
  const wrong = pickWrongForms(answer, [...typical, ...shuffle(others, random)], CHOICES - 1, alsoAccepted);
  return {
    lesson,
    form: chosen.form,
    level: isN4Lesson ? 'N4' : word.level,
    targetLabel: chosen.labelDe,
    base: surface(word.dict, word.kana, word.ruby),
    meaningDe: word.meaningDe,
    kindLabel,
    answer,
    choices: shuffle([answer, ...wrong], random),
    written: stage >= FORM_WRITING_STAGE,
    alsoAccepted,
    explanation: chosen.explanation,
  };
}

export function isWrittenFormCorrect(input: string, accepted: string[]): boolean {
  const typed = normalizeWrittenWord(input);
  return typed !== '' && accepted.some((text) => normalizeWrittenWord(text) === typed);
}

export const acceptedForms = (q: DrillQuestion) => [q.answer.dict, q.answer.kana, ...q.alsoAccepted];

export const getFormProgress = (progress: Record<string, GrammarProgress>, id: FormId) =>
  getGrammarProgress(progress, formIntroId(id));

/** Learned but never asked counts as due: the first question should follow the lesson soon. */
export function isFormDue(progress: Record<string, GrammarProgress>, id: FormId, now = Date.now()): boolean {
  const p = getFormProgress(progress, id);
  return p.lastPracticedAt === null || isGrammarDue(p, now);
}

/** Learned forms of the level, due ones first, the longest overdue one in front. */
export function getReviewForms(
  learned: ReadonlySet<FormId>,
  progress: Record<string, GrammarProgress>,
  level: 'all' | JlptLevel,
  now = Date.now(),
): FormId[] {
  return FORM_LESSONS.filter((lesson) => learned.has(lesson.id) && (level === 'all' || lesson.level === level))
    .map((lesson) => lesson.id)
    .sort(
      (a, b) =>
        Number(isFormDue(progress, b, now)) - Number(isFormDue(progress, a, now)) ||
        compareReviewAge(getFormProgress(progress, a), getFormProgress(progress, b), now),
    );
}
