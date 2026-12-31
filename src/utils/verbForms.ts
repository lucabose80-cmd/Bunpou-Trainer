import { FORM_LESSONS, FormId } from '../data/formLessons';
import { FULL_VOCAB_LIST } from '../data/vocabBank';
import { Exercise, GrammarProgress } from '../types/grammar';
import { conjugateAdj, conjugateVerb, VerbClass, VerbForm } from './japaneseConjugator';
import { stripRuby } from './rubyParser';

/** Verbs on 〜eru / 〜iru that still belong to the u-verbs. */
const GODAN_RU = new Set(['帰る', '入る', '走る', '知る', '切る', '要る', '減る', '滑る', '参る', 'まいる', '煎る', '伐る']);
const E_OR_I = /[いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ]る$/;

function verbClassOf(jp: string, reading: string): VerbClass {
  if (jp.endsWith('する')) return 'suru';
  if (jp === '来る') return 'kuru';
  return E_OR_I.test(reading) && !GODAN_RU.has(jp) ? 'ichidan' : 'godan';
}

/** Letters that may follow a form ending in 〜る once the る is cut off: 読める, 読めます, 読めない, 読めた … */
const RU_TAIL = '[るまなてた]';
const SEARCHED: [FormId, VerbForm, (surface: string) => string][] = [
  ['te', 'te', (s) => s],
  // 食べたい and 食べたがる are built on the ます stem, not on the た form.
  ['ta', 'ta', (s) => `${s}(?![いくが])`],
  ['ba', 'ba', (s) => s],
  // Not the よう of 〜ように and 〜ようだ.
  ['volitional', 'volitional', (s) => `${s}(?![になでだ])`],
  ['potential', 'potential', (s) => s.slice(0, -1) + RU_TAIL],
  ['passive', 'passive', (s) => s.slice(0, -1) + RU_TAIL],
  ['causative', 'causative', (s) => s.slice(0, -1) + RU_TAIL],
  ['causativePassive', 'causativePassive', (s) => s.slice(0, -1) + RU_TAIL],
];

/** Everyday words that contain the letters of a conjugated する, いる or ある. */
const NOISE = /そして|どうして|について|わたし|あした|いたしま|いただ|かもしれない|(?<=[まで])した/g;
/** Words of the vocabulary list that only look like verbs. */
const NO_VERBS =
  /^([一二三四五六七八九]つ|いつ|いくつ|〜ずつ|近く|遠く|朝早く|よく|すぐ|もうすぐ|まっすぐ|もう|どう|そう|こう|向こう|とうとう|ぶどう|ごちそう|ようやく|なるべく|しばらく|ますます)$/;

function buildPatterns(): [FormId, RegExp][] {
  const words = new Set(FULL_VOCAB_LIST.map((v) => v.jp));
  const found = new Map<FormId, Set<string>>();
  const add = (id: FormId, pattern: string) => {
    if (!found.has(id)) found.set(id, new Set());
    found.get(id)!.add(pattern);
  };
  for (const { jp, reading } of FULL_VOCAB_LIST) {
    if (/[うくぐすつぬぶむる]$/.test(jp) && !NO_VERBS.test(jp)) {
      const verb = { dict: jp, kana: reading, ruby: jp, verbClass: verbClassOf(jp, reading) };
      for (const [id, form, toPattern] of SEARCHED) {
        const surface = conjugateVerb(verb, form).dict;
        // 開ける is a word of its own, not only „can open“ from 開く; the same goes for できる. 違える is part of 間違える.
        if (!words.has(surface) && surface !== '違える') add(id, toPattern(surface));
      }
    } else if (jp.endsWith('い') && jp !== 'ない') {
      const adj = { dict: jp, kana: reading, ruby: jp, adjClass: 'i' as const };
      const adverb = conjugateAdj(adj, 'adverb').dict;
      for (const tail of ['ない', 'なかった', 'て']) add('adj', adverb + tail);
      add('adj', conjugateAdj(adj, 'past').dict);
      add('ba', conjugateAdj(adj, 'ba').dict);
    }
  }
  return [...found].map(([id, patterns]) => [id, new RegExp([...patterns].join('|'))]);
}

let patterns: [FormId, RegExp][] | null = null;
const cache = new Map<string, FormId[]>();

/** Conjugations that occur in a Japanese text with ruby, apart from the ます form. */
export function findForms(ruby: string): FormId[] {
  const cached = cache.get(ruby);
  if (cached) return cached;
  patterns ??= buildPatterns();
  const text = stripRuby(ruby).replace(/\s+/g, '').replace(NOISE, '・');
  const forms = patterns.filter(([, pattern]) => pattern.test(text)).map(([id]) => id);
  // 高くない and 学生じゃない are taught with adjectives and です, 危ない and 少ない are plain words.
  if (/(?<![くゃは危少])(ない|なかった|なくて|なければ|なくても|ないで)/.test(text)) forms.push('nai');
  cache.set(ruby, forms);
  return forms;
}

/** Topics that teach or use a form without the sentence showing it clearly. */
const TOPIC_FORMS: Record<string, FormId[]> = {
  'n4-potential': ['potential'],
  'n4-passive': ['passive'],
  'n4-causative': ['causative'],
  'n4-causative-passive': ['causativePassive'],
  'n4-garu': ['te'],
  // Built on the ます stem.
  ...Object.fromEntries(
    [
      'n5-ni-iku', 'n5-tai', 'n4-sou-appearance', 'n4-hajimeru-owaru', 'n4-kata', 'n4-nagara', 'n4-yasui-nikui',
      'n4-sugiru', 'n4-nasai', 'n4-sonkeigo', 'n4-kenjougo', 'n4-o-kudasai',
    ].map((id) => [id, ['masu'] as FormId[]]),
  ),
};
/** 食べられる stands for one form only, depending on the topic. */
const SHARED: Partial<Record<FormId, FormId>> = { passive: 'potential', potential: 'passive' };

function sentenceOf(ex: Exercise): string {
  if (ex.type === 'cloze') return `${ex.sentenceBefore}${ex.displayAnswer}${ex.sentenceAfter}`;
  if (ex.type === 'puzzle') return ex.tokens.join('');
  return ex.type === 'fix' ? ex.correctedFullSentence : ex.displayAnswer;
}

/** What the learner has to write; the tiles of a puzzle are given. */
function writtenPart(ex: Exercise): string {
  if (ex.type === 'puzzle') return '';
  return ex.type === 'fix' ? ex.displayFix : ex.displayAnswer;
}

const order = new Map(FORM_LESSONS.map((lesson, i) => [lesson.id, i]));

/** Conjugations a sentence needs. `written` is the part the learner has to come up with. */
export function formsOfSentence(grammarId: string, sentence: string, written: string): FormId[] {
  const topicForms = TOPIC_FORMS[grammarId] ?? [];
  const forms = new Set<FormId>([...findForms(sentence), ...topicForms]);
  for (const form of topicForms) {
    const twin = SHARED[form];
    if (twin) forms.delete(twin);
  }
  if (forms.has('passive') && forms.has('potential')) forms.delete('passive');
  // 話させられる contains the causative and the passive.
  if (forms.has('causativePassive')) for (const part of ['causative', 'passive', 'potential'] as const) forms.delete(part);
  // です and あります are learned as words, everything else needs the verb groups.
  if (/ま(す|せん|した|しょう)/.test(stripRuby(written).replace(/(あり|い|ござい|思い)ま/g, ''))) forms.add('masu');
  if ([...forms].some((f) => f !== 'adj' && f !== 'masu')) forms.add('masu');
  return [...forms].sort((a, b) => order.get(a)! - order.get(b)!);
}

export function formsOfExercise(ex: Exercise): FormId[] {
  return formsOfSentence(ex.grammarId, sentenceOf(ex), writtenPart(ex));
}

/** Used in `seenIntroIds` and `progress` next to the grammar topics, so both are synced and reset with them. */
export const FORM_ID_PREFIX = 'form-';
export const formIntroId = (form: FormId) => `${FORM_ID_PREFIX}${form}`;

/** Topics that cannot be mastered without the form. */
const FORM_TOPICS: Record<FormId, string[]> = {
  masu: ['n5-masu-past', 'n5-masu-neg'],
  adj: ['n5-adj-i-na'],
  te: ['n5-te-form', 'n5-te-kudasai', 'n5-te-iru'],
  nai: ['n5-nai-de-kudasai', 'n4-nakereba-naranai', 'n4-nakute-mo-ii'],
  ta: ['n5-ta-koto-ga-aru', 'n5-tari-tari', 'n5-hou-ga-ii'],
  potential: ['n4-potential'],
  volitional: ['n4-volitional'],
  ba: ['n4-ba'],
  passive: ['n4-passive'],
  causative: ['n4-causative'],
  causativePassive: ['n4-causative-passive'],
};
const MASTERED = 4;

/** Learned means: the lesson was done, or one of its topics is mastered (progress from before the lessons existed). */
export function getLearnedForms(seenIntroIds: string[], progress: Record<string, GrammarProgress>): Set<FormId> {
  return new Set(
    FORM_LESSONS.map((lesson) => lesson.id).filter(
      (id) =>
        seenIntroIds.includes(formIntroId(id)) ||
        formIntroId(id) in progress ||
        FORM_TOPICS[id].some((topic) => (progress[topic]?.mastery ?? 0) >= MASTERED),
    ),
  );
}
