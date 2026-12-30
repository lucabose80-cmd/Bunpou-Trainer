import { Exercise } from '../types/grammar';
import { evaluateJapaneseAnswer, EvaluationResult } from './japaneseEvaluator';
import { rubyToKana, stripRuby } from './rubyParser';

/**
 * Polite (です/ます) and plain (だ/dictionary form) sentence endings.
 *
 * Where a task does not ask for one of them, both count and the feedback shows both.
 * Where the polite form itself is practised, the task says so and only that form counts.
 */

/** Grammar points whose very subject is a polite form. */
const POLITE_ONLY = new Set([
  'n5-desu-janai',
  'n5-ka-question',
  'n5-deshita',
  'n5-masu-past',
  'n5-masu-neg',
  'n5-masen-ka',
  'n5-mashou',
  'n4-te-itadakemasen-ka',
  'n4-sonkeigo',
  'n4-kenjougo',
  'n4-o-kudasai',
  'n4-kudasaru-itadaku',
]);

const GODAN_ROWS: Record<string, { u: string; a: string; o: string; ta: string }> = {
  い: { u: 'う', a: 'わ', o: 'お', ta: 'った' },
  ち: { u: 'つ', a: 'た', o: 'と', ta: 'った' },
  り: { u: 'る', a: 'ら', o: 'ろ', ta: 'った' },
  み: { u: 'む', a: 'ま', o: 'も', ta: 'んだ' },
  び: { u: 'ぶ', a: 'ば', o: 'ぼ', ta: 'んだ' },
  に: { u: 'ぬ', a: 'な', o: 'の', ta: 'んだ' },
  き: { u: 'く', a: 'か', o: 'こ', ta: 'いた' },
  ぎ: { u: 'ぐ', a: 'が', o: 'ご', ta: 'いだ' },
  し: { u: 'す', a: 'さ', o: 'そ', ta: 'した' },
};

/** ます stems in -i that nevertheless belong to the る-verbs. */
const ICHIDAN_I =
  /(起(\[お\])?き|借(\[か\])?り|降\[お\]り|浴(\[あ\])?び|足(\[た\])?り|[過す](\[す\])?ぎ|落(\[お\])?ち|[閉感信](\[[^\]]+\])?じ|[てで]み|でき|出来(\[でき\])?|(^|[にがもはてで、]|[匹人](\[[^\]]+\])?)い)$/;
const SURU = /((物(\[もの\])?|[\u4e00-\u9faf]{2,}(\[[^\]]+\])?|[ァ-ヶー]|[をにがはもりちいん]|(?<!な)く|お[^をがに]{1,8}[えし])し|^し)$/;
const KURU = /(来(\[き\])?|(て|が|へ|^)き)$/;

interface PlainForms {
  dict: string;
  nai: string;
  ta: string;
  volitional: string;
}

function plainForms(stem: string): PlainForms | null {
  const base = stem.slice(0, -1);
  if (/あり$/.test(stem)) {
    return { dict: `${base}る`, nai: `${stem.slice(0, -2)}ない`, ta: `${base}った`, volitional: `${base}ろう` };
  }
  if (/いらっしゃい$/.test(stem)) {
    return { dict: `${base}る`, nai: `${base}らない`, ta: `${base}った`, volitional: `${base}ろう` };
  }
  if (KURU.test(stem)) {
    const annotated = stem.endsWith('来[き]');
    const head = annotated ? stem.slice(0, -4) : base;
    const form = (reading: string) => (annotated ? `${head}来[${reading}]` : stem.endsWith('来') ? stem : head + reading);
    return { dict: `${form('く')}る`, nai: `${form('こ')}ない`, ta: `${form('き')}た`, volitional: `${form('こ')}よう` };
  }
  if (SURU.test(stem)) {
    return { dict: `${base}する`, nai: `${stem}ない`, ta: `${stem}た`, volitional: `${stem}よう` };
  }
  const row = GODAN_ROWS[stem.slice(-1)];
  if (!row || ICHIDAN_I.test(stem)) {
    if (!/[えけげせてでねべめれ\]\u4e00-\u9faf]$/.test(stem) && !ICHIDAN_I.test(stem)) return null;
    return { dict: `${stem}る`, nai: `${stem}ない`, ta: `${stem}た`, volitional: `${stem}よう` };
  }
  const isIku = /(行(\[い\])?|(^|[てで])い)き$/.test(stem);
  return {
    dict: base + row.u,
    nai: `${base}${row.a}ない`,
    ta: base + (isIku ? 'った' : row.ta),
    volitional: `${base}${row.o}う`,
  };
}

const isIAdjective = (word: string) =>
  /い$/.test(word) &&
  !/(きれい|きらい|嫌(\[きら\])?い|(?<!(見|飲|読|休|住|頼)(\[[^\]]+\])?)みたい|くらい|ぐらい|せい|めい)$/.test(word);

/** Plain counterparts of one clause, the most common one first. */
function plainClause(text: string): string[] {
  let match = text.match(/^(.*?)(か|よね|ね|よ)$/);
  const isPoliteEnd = /(です|ます|ません|でした|ました|ましょう|でしょう)$/;
  if (match && isPoliteEnd.test(match[1])) {
    const [, head, particle] = match;
    if (particle !== 'か') return plainClause(head).slice(0, 1).map((p) => p + particle);
    // Plain questions drop か (and だ): 学生ですか → 学生？
    if (/ましょう$/.test(head)) return plainClause(head).map((p) => `${p}か`);
    return head.endsWith('です') ? [head.slice(0, -2)] : plainClause(head);
  }
  if (text.endsWith('ありがとうございます')) return [text.slice(0, -5)];
  if (text.endsWith('でしょう')) return [`${text.slice(0, -4)}だろう`];

  match = text.match(/^(.+)(ませんでした|ません|ましょう|ました|ます)$/);
  if (match) {
    const forms = plainForms(match[1]);
    if (!forms) return [];
    switch (match[2]) {
      case 'ます':
        return [forms.dict];
      case 'ました':
        return [forms.ta];
      case 'ません':
        return [forms.nai];
      case 'ましょう':
        return [forms.volitional];
      default:
        return [`${forms.nai.slice(0, -1)}かった`];
    }
  }
  match = text.match(/^(.*)でした$/);
  if (match) return [`${match[1]}だった`];
  match = text.match(/^(.*)です$/);
  if (!match) return [];
  const word = match[1];
  if (isIAdjective(word) || /かった$/.test(word)) return [word];
  return /[んの]$/.test(word) ? [`${word}だ`] : [`${word}だ`, word];
}

/**
 * Plain counterparts of a polite sentence, the most common one first.
 * Works on ruby notation, kanji and kana; empty if the sentence has no polite ending.
 */
export function toPlainForms(sentence: string): string[] {
  const text = sentence.replace(/[。？?！!\s]+$/, '');
  const linked = text.match(/^(.*?(?:です|ます|ません|でした|ました))((?:が|けど|から)、?)(.+)$/);
  let plain = plainClause(linked ? linked[3] : text);
  if (linked) {
    const first = plainClause(linked[1])[0];
    plain = plain.map((p) => `${first ?? linked[1]}${linked[2]}${p}`);
  }
  return plain.flatMap((p) => {
    if (/^はい/.test(p)) return [p.replace(/^はい/, 'うん'), p];
    if (/^そうですね/.test(p)) return [p.replace(/^そうですね/, 'そうだね'), p];
    if (/^いいえ/.test(p)) return [p.replace(/^いいえ/, 'ううん'), p.replace(/^いいえ/, 'いや'), p];
    return [p];
  });
}

const compact = (text: string) => text.replace(/[。、？?！!\s]+/g, '');
const isPolite = (text: string) =>
  /(です|ます|ません|でした|ました|ましょう|でしょう)(か|ね|よ|よね)?$/.test(compact(text));

/**
 * Replaces the ending of the model answer in its other spellings. The model carries furigana and
 * thus the verb class, which a bare みます (見る? 読む?) does not show.
 */
function endingSwaps(politeRuby: string, plainRuby: string): [string, string][] {
  let start = 0;
  while (start < politeRuby.length && politeRuby[start] === plainRuby[start]) start += 1;
  const word = politeRuby.slice(0, start).match(/(?:[\u4e00-\u9faf々]+(?:\[[^\]]*\]?)?[ぁ-ん]{0,4}|.{1,2})$/);
  if (word) start -= word[0].length;
  const from = politeRuby.slice(start);
  const to = plainRuby.slice(start);
  return [
    [stripRuby(from), stripRuby(to)],
    [rubyToKana(from), rubyToKana(to)],
  ];
}

interface AnswerParts {
  /** Sentence before the typed part, in ruby notation. */
  before: string;
  display: string;
  answers: string[];
  kana: string[];
}

function answerParts(ex: Exercise): AnswerParts | null {
  switch (ex.type) {
    case 'translate':
    case 'dialogue':
      return { before: '', display: ex.displayAnswer, answers: ex.acceptedAnswers, kana: ex.acceptedKana };
    case 'cloze':
      if (compact(ex.sentenceAfter)) return null;
      return {
        before: ex.sentenceBefore,
        display: ex.displayAnswer,
        answers: ex.acceptedAnswers,
        kana: ex.acceptedKana,
      };
    case 'fix':
      if (ex.errorIndex !== ex.segments.length - 1) return null;
      return {
        before: ex.segments.slice(0, -1).join(''),
        display: ex.displayFix,
        answers: ex.acceptedFixes,
        kana: ex.acceptedFixesKana,
      };
    default:
      return null;
  }
}

export interface PolitenessInfo {
  /** `polite`: only the polite form counts. `both`: either form counts. */
  asked: 'polite' | 'both';
  /** Plain counterpart of the model answer (ruby notation). */
  plainDisplay: string;
  plainAnswers: string[];
  plainKana: string[];
}

/** Null if the typed part has no polite sentence ending, so there is nothing to tell apart. */
export function getPoliteness(ex: Exercise): PolitenessInfo | null {
  const parts = answerParts(ex);
  if (!parts || ex.type === 'puzzle') return null;
  const { before } = parts;
  const inGap = (full: string, prefix: string) =>
    full.startsWith(prefix) && full.length > prefix.length ? [full.slice(prefix.length)] : [];

  const politeFull = (before + parts.display).replace(/[。？?！!\s]+$/, '');
  const plainFull = toPlainForms(politeFull);
  const plainDisplay = plainFull.flatMap((p) => inGap(p, before))[0];
  if (!plainDisplay) return null;

  const swaps = plainFull.flatMap((p) => endingSwaps(politeFull, p));
  const convert = (answer: string, prefix: string): string[] => {
    const full = compact(prefix) + compact(answer);
    const swapped = swaps
      .filter(([from]) => full.endsWith(compact(from)))
      .map(([from, to]) => full.slice(0, full.length - compact(from).length) + compact(to));
    return [...swapped, ...(swapped.length === 0 ? toPlainForms(full) : [])].flatMap((p) =>
      inGap(p, compact(prefix)),
    );
  };
  const collect = (answers: string[], prefix: string, model: string) =>
    Array.from(new Set([compact(model), ...answers.flatMap((a) => convert(a, prefix))])).filter(
      (a) => !answers.includes(a),
    );

  const accepted = [...parts.answers, ...parts.kana].map(compact);
  const task =
    ex.type === 'dialogue' ? ex.replyGoalDe : ex.type === 'cloze' ? `${ex.promptDe} ${ex.cue}` : ex.promptDe;
  // The quoted German sentence may itself contain the word "höflich".
  const asksPolite =
    POLITE_ONLY.has(ex.grammarId) || /höflich/i.test(task.replace(/„[^“]*“/g, ''));
  const isQuestion = /か[。？?]*$/.test(parts.display);
  const mark = /。$/.test(parts.display) ? (isQuestion ? '？' : '。') : '';
  return {
    asked: asksPolite && !accepted.includes(compact(stripRuby(plainDisplay))) ? 'polite' : 'both',
    plainDisplay: plainDisplay + mark,
    plainAnswers: collect(parts.answers, stripRuby(before), stripRuby(plainDisplay)),
    plainKana: collect(parts.kana, rubyToKana(before), rubyToKana(plainDisplay)),
  };
}

/** Checks a typed answer and takes the polite and the plain form into account. */
export function evaluateExerciseAnswer(ex: Exercise, input: string): EvaluationResult {
  const parts =
    ex.type === 'fix'
      ? { answers: ex.acceptedFixes, kana: ex.acceptedFixesKana }
      : ex.type === 'puzzle' || ex.type === 'own'
        ? { answers: [], kana: [] }
        : { answers: ex.acceptedAnswers, kana: ex.acceptedKana };
  const result = evaluateJapaneseAnswer(input, parts.answers, parts.kana);
  const info = getPoliteness(ex);
  if (!info) return result;

  if (result.verdict === 'correct') {
    if (info.asked === 'polite' || !result.matchedAnswer) return result;
    const usedPolite = isPolite(result.matchedAnswer);
    return {
      ...result,
      feedbackDe: `Genau richtig! Das ist die ${usedPolite ? 'höfliche' : 'einfache'} Form.`,
    };
  }

  const plain = evaluateJapaneseAnswer(input, info.plainAnswers, info.plainKana);
  if (plain.verdict === 'correct') {
    return info.asked === 'both'
      ? { ...plain, feedbackDe: 'Genau richtig! Das ist die einfache Form.' }
      : {
          ...plain,
          verdict: 'close',
          feedbackDe: 'Der Inhalt stimmt, aber das ist die einfache Form. Gefragt ist hier die höfliche.',
        };
  }
  // A typo in the plain form is a typo, not a missing polite ending.
  return info.asked === 'both' && plain.verdict === 'close' ? plain : result;
}
