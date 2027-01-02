import { CONJUGATION_ADJS, CONJUGATION_VERBS, ConjugationVerbItem } from '../data/conjugationBank';
import { FormId } from '../data/formLessons';
import { AdjForm, AdjInput, conjugateAdj, conjugateVerb, VerbForm } from './japaneseConjugator';

/** Reference tables to look things up. Everything is built by the same conjugator the tasks use. */

export interface FormRow<T> {
  id: string;
  labelDe: string;
  /** Ruby text, or null where nobody uses this form of the word. */
  build: (word: T) => string | null;
}

export interface RowGroup<T> {
  titleDe: string;
  rows: FormRow<T>[];
}

function verbRow(id: VerbForm, labelDe: string, lesson?: FormId, tail = ''): FormRow<ConjugationVerbItem> {
  return {
    id: id + tail,
    labelDe,
    build: (verb) => (lesson && verb.skip?.includes(lesson) ? null : conjugateVerb(verb, id).ruby + tail),
  };
}

/** ある has no 〜たい and no 〜ましょう. */
function notForAru(row: FormRow<ConjugationVerbItem>): FormRow<ConjugationVerbItem> {
  return { ...row, build: (verb) => (verb.dict === 'ある' ? null : row.build(verb)) };
}

export const VERB_ROW_GROUPS: RowGroup<ConjugationVerbItem>[] = [
  {
    titleDe: 'Höflich (ます)',
    rows: [
      verbRow('masu', 'Gegenwart', 'masu'),
      verbRow('masen', 'nicht', 'masu'),
      verbRow('mashita', 'Vergangenheit', 'masu'),
      verbRow('masendeshita', 'Vergangenheit, nicht', 'masu'),
      notForAru(verbRow('mashou', 'lass uns …', 'masu')),
      notForAru({ ...verbRow('masuStem', 'möchte (〜たい)', undefined, 'たい') }),
    ],
  },
  {
    titleDe: 'Einfach & verbinden',
    rows: [
      verbRow('dict', 'Wörterbuchform'),
      verbRow('nai', 'nicht (ない)', 'nai'),
      verbRow('ta', 'Vergangenheit (た)', 'ta'),
      verbRow('nakatta', 'Vergangenheit, nicht', 'nai'),
      verbRow('te', 'und / bitte (て)', 'te'),
      verbRow('nakute', 'nicht … und (なくて)', 'nai'),
    ],
  },
  {
    titleDe: 'Weitere Formen',
    rows: [
      verbRow('potential', 'können', 'potential'),
      verbRow('volitional', 'lass uns / will (〜よう)', 'volitional'),
      verbRow('ba', 'wenn (ば)', 'ba'),
      verbRow('nakereba', 'wenn nicht', 'ba'),
      verbRow('ta', 'wenn / als (たら)', 'ta', 'ら'),
      verbRow('passive', 'Passiv: wird …', 'passive'),
      verbRow('causative', 'lassen / machen', 'causative'),
      verbRow('causativePassive', 'gezwungen werden', 'causativePassive'),
    ],
  },
];

const verbByDict = (dict: string) => CONJUGATION_VERBS.find((verb) => verb.dict === dict)!;

/** One typical verb for each group. */
export const GROUP_COLUMNS: { headDe: string; word: ConjugationVerbItem }[] = [
  { headDe: 'ru-Verb', word: verbByDict('食べる') },
  { headDe: 'u-Verb', word: verbByDict('飲む') },
  { headDe: 'unregelmäßig', word: verbByDict('する') },
  { headDe: 'unregelmäßig', word: verbByDict('来る') },
];

/** One verb for each ending of the u-verbs, and 行く as the one that steps out of line. */
export const ENDING_ROWS: { headDe: string; word: ConjugationVerbItem }[] = (
  [
    ['〜う', '買う'], ['〜つ', '待つ'], ['〜る', '帰る'], ['〜む', '飲む'], ['〜ぶ', '遊ぶ'],
    ['〜ぬ', '死ぬ'], ['〜く', '書く'], ['〜ぐ', '泳ぐ'], ['〜す', '話す'], ['Ausnahme', '行く'],
  ] as const
).map(([headDe, dict]) => ({ headDe, word: verbByDict(dict) }));

export const ENDING_COLUMNS: FormRow<ConjugationVerbItem>[] = [
  verbRow('masu', 'ます', 'masu'),
  verbRow('te', 'て', 'te'),
  verbRow('ta', 'た', 'ta'),
  verbRow('nai', 'ない', 'nai'),
  verbRow('potential', 'können', 'potential'),
  verbRow('volitional', '〜おう', 'volitional'),
  verbRow('ba', 'ば', 'ba'),
  verbRow('passive', 'Passiv', 'passive'),
  verbRow('causative', 'lassen', 'causative'),
  verbRow('causativePassive', 'gezwungen', 'causativePassive'),
];

/** Nouns take the same endings as な-adjectives, apart from の in front of a noun. */
export interface DescribingWord extends AdjInput {
  meaningDe: string;
  isNoun?: boolean;
}

const plainEnd = (w: DescribingWord) => (w.adjClass === 'i' ? '' : 'だ');
const surface = (w: DescribingWord, form: AdjForm) => conjugateAdj(w, form).ruby;

function adjRow(id: string, labelDe: string, build: (w: DescribingWord) => string | null): FormRow<DescribingWord> {
  return { id, labelDe, build };
}

export const ADJ_ROW_GROUPS: RowGroup<DescribingWord>[] = [
  {
    titleDe: 'Einfach',
    rows: [
      adjRow('plain', 'ist', (w) => w.ruby + plainEnd(w)),
      adjRow('negative', 'ist nicht', (w) => surface(w, 'negative')),
      adjRow('past', 'war', (w) => surface(w, 'past')),
      adjRow('pastNegative', 'war nicht', (w) => surface(w, 'pastNegative')),
    ],
  },
  {
    titleDe: 'Höflich (です)',
    rows: [
      adjRow('desu', 'ist', (w) => `${w.ruby}です`),
      adjRow('negativePolite', 'ist nicht', (w) =>
        w.adjClass === 'i' ? `${surface(w, 'negative')}です` : `${w.ruby}じゃありません`,
      ),
      adjRow('pastPolite', 'war', (w) => (w.adjClass === 'i' ? `${surface(w, 'past')}です` : `${w.ruby}でした`)),
      adjRow('pastNegativePolite', 'war nicht', (w) =>
        w.adjClass === 'i' ? `${surface(w, 'pastNegative')}です` : `${w.ruby}じゃありませんでした`,
      ),
    ],
  },
  {
    titleDe: 'Verbinden & mehr',
    rows: [
      adjRow('modifier', 'vor einem Nomen', (w) => (w.isNoun ? `${w.ruby}の` : surface(w, 'modifier'))),
      adjRow('te', 'und', (w) => surface(w, 'te')),
      adjRow('adverb', 'Adverb', (w) => (w.isNoun ? null : surface(w, 'adverb'))),
      adjRow('ba', 'wenn (ば / なら)', (w) => surface(w, 'ba')),
      adjRow('tara', 'wenn / als (たら)', (w) => surface(w, 'tara')),
      adjRow('node', 'weil', (w) => surface(w, 'node')),
      adjRow('noni', 'obwohl', (w) => surface(w, 'noni')),
      adjRow('sou', 'sieht … aus', (w) => (w.isNoun ? null : surface(w, 'sou'))),
    ],
  },
];

const adjByDict = (dict: string) => CONJUGATION_ADJS.find((adj) => adj.dict === dict)!;

export const ADJ_COLUMNS: { headDe: string; word: DescribingWord }[] = [
  { headDe: 'い-Adjektiv', word: adjByDict('高い') },
  { headDe: 'Ausnahme', word: adjByDict('いい') },
  { headDe: 'な-Adjektiv', word: adjByDict('静か') },
  {
    headDe: 'Nomen',
    word: { dict: '学生', kana: 'がくせい', ruby: '学生[がくせい]', adjClass: 'na', meaningDe: 'Student', isNoun: true },
  },
];
