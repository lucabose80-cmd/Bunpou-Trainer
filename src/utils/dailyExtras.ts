import { buildQuestion } from '../components/ConjugationDrillView';
import { buildVocabQuiz, VocabRow } from '../components/VocabView';
import { LISTENING_BANK } from '../data/listeningBank';
import { READING_BANK } from '../data/readingBank';
import { FULL_VOCAB_LIST } from '../data/vocabBank';
import {
  GrammarProgress,
  JlptLevel,
  ReadingPassageProgress,
  VocabProgress,
} from '../types/grammar';
import { AdjForm, VerbForm } from './japaneseConjugator';
import { assessJapaneseTextFit, getRecommendedJlptLevel } from './comprehensibleInput';
import { getGrammarProgress } from './sessionEngine';
import { extractVocabKeysFromJapaneseText, getVocabProgress, isVocabKnown } from './vocabKnowledge';

export type DailyExtraKind = 'vocab' | 'conjugation' | 'listening' | 'reading';

export interface DailyExtraQuestion {
  id: string;
  promptDe: string;
  /** Japanese word the question is about, inline ruby allowed. */
  wordRuby?: string;
  wordNote?: string;
  choices: { value: string; ruby?: string }[];
  answer: string;
  explanationDe?: string;
  speakText?: string;
  vocabKey?: string;
}

/** A task from „Üben“ or „Vokabeln“ that closes the daily session. */
export interface DailyExtra {
  id: string;
  kind: DailyExtraKind;
  level: JlptLevel;
  titleRuby: string;
  introDe?: string;
  /** Text to read; for listening tasks it stays hidden until the answer. */
  textRuby?: string;
  spokenJp?: string;
  questions: DailyExtraQuestion[];
  /** Key in readingProgress, only for tasks that can be completed. */
  progressKey?: string;
  /** Words that count as understood once the whole task is solved. */
  textVocabKeys?: string[];
}

export interface DailyExtraInput {
  levelFilter: 'all' | JlptLevel;
  grammarProgress: Record<string, GrammarProgress>;
  vocabKnowledge: Record<string, VocabProgress>;
  readingProgress: Record<string, ReadingPassageProgress>;
}

/** So many grammar topics must have been answered correctly before a kind of text joins in. */
export const LISTENING_UNLOCK = 5;
export const READING_UNLOCK = 8;
const QUIZ_QUESTIONS = 2;

/** A form is only asked once one of the topics that teach it has been answered correctly. */
export const VERB_FORM_TOPICS = {
  masu: ['n5-masu-past', 'n5-masu-neg'],
  te: ['n5-te-form', 'n5-te-kudasai'],
  nai: ['n5-nai-de-kudasai', 'n4-nakereba-naranai', 'n4-nakute-mo-ii'],
  ta: ['n5-ta-koto-ga-aru', 'n5-tari-tari', 'n5-hou-ga-ii'],
  potential: ['n4-potential'],
  ba: ['n4-ba'],
} satisfies Partial<Record<VerbForm, string[]>>;
export const ADJ_FORM_TOPICS = {
  negative: ['n5-adj-i-na'],
  past: ['n5-adj-i-na'],
  adverb: ['n5-naru', 'n4-ku-suru'],
  ba: ['n4-ba'],
} satisfies Partial<Record<AdjForm, string[]>>;

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  return items
    .map((item) => ({ item, order: rng() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

function buildVocabExtra({ levelFilter, vocabKnowledge }: DailyExtraInput, rng: () => number): DailyExtra | null {
  // Only words that already came up; the most uncertain ones first.
  const rows: VocabRow[] = FULL_VOCAB_LIST.flatMap((item) => {
    const progress = getVocabProgress(vocabKnowledge, item.jp);
    const seen = progress.known || progress.exposures > 0 || progress.lookups > 0;
    if (!seen || (levelFilter !== 'all' && item.level !== levelFilter)) return [];
    const status = isVocabKnown(vocabKnowledge, item.jp) ? 'known' : 'learning';
    return [{ key: item.jp, ruby: item.ruby, de: item.de, level: item.level, status, progress }];
  });
  const questions = buildVocabQuiz(rows, levelFilter, Math.floor(rng() * 10_000))
    .filter((q) => q.choices.length >= 3)
    .slice(0, QUIZ_QUESTIONS);
  if (questions.length < QUIZ_QUESTIONS) return null;
  return {
    id: 'extra-vocab',
    kind: 'vocab',
    level: questions.every((q) => rows.find((r) => r.key === q.key)?.level === 'N4') ? 'N4' : 'N5',
    titleRuby: 'Wörter aus deinen Übungen',
    questions: questions.map((q) => ({
      id: `vocab-${q.key}`,
      promptDe: 'Was bedeutet dieses Wort?',
      wordRuby: q.ruby,
      choices: q.choices.map((value) => ({ value })),
      answer: q.de,
      speakText: q.ruby,
      vocabKey: q.key,
    })),
  };
}

function buildConjugationExtra(
  { levelFilter, grammarProgress }: DailyExtraInput,
  rng: () => number,
): DailyExtra | null {
  const practicedForms = (topicsByForm: Record<string, string[]>) =>
    Object.keys(topicsByForm).filter((form) =>
      topicsByForm[form].some((id) => getGrammarProgress(grammarProgress, id).mastery >= 1),
    );
  const verbForms = practicedForms(VERB_FORM_TOPICS);
  const adjForms = practicedForms(ADJ_FORM_TOPICS);
  if (verbForms.length + adjForms.length === 0) return null;

  const level = levelFilter === 'N5' || getRecommendedJlptLevel(grammarProgress) === 'N5' ? 'N5' : 'all';
  const questions: DailyExtraQuestion[] = [];
  const usedWords = new Set<string>();
  const start = Math.floor(rng() * 10_000);
  // buildQuestion walks through words and forms by seed, so the next seeds are tried until the form fits.
  for (let seed = start; seed < start + 400 && questions.length < QUIZ_QUESTIONS; seed += 1) {
    const q = buildQuestion(level, seed);
    const allowed = seed % 3 === 2 ? adjForms : verbForms;
    if (!allowed.includes(q.form) || usedWords.has(q.baseDict)) continue;
    usedWords.add(q.baseDict);
    questions.push({
      id: `conj-${seed}`,
      promptDe: `Bilde die ${q.targetLabel} von:`,
      wordRuby: q.baseRuby,
      wordNote: `${q.meaningDe} · ${q.kindLabel}`,
      choices: q.choices.map((c) => ({ value: c.dict, ruby: c.ruby })),
      answer: q.answerDict,
      speakText: q.answerKana,
      vocabKey: q.baseDict,
    });
  }
  if (questions.length === 0) return null;
  return {
    id: 'extra-conjugation',
    kind: 'conjugation',
    level: level === 'N5' ? 'N5' : 'N4',
    titleRuby: 'Formen bilden',
    questions,
  };
}

/** Unsolved texts first, then the ones solved longest ago; too hard ones stay out. */
function pickText<T extends { level: JlptLevel }>(
  items: T[],
  textOf: (item: T) => string,
  keyOf: (item: T) => string,
  { levelFilter, grammarProgress, vocabKnowledge, readingProgress }: DailyExtraInput,
): T | null {
  const reachedN4 = levelFilter === 'N4' || getRecommendedJlptLevel(grammarProgress) === 'N4';
  const fitting = items
    .filter((item) => (levelFilter === 'all' ? item.level === 'N5' || reachedN4 : item.level === levelFilter))
    .map((item) => {
      const { unknownCount, totalWords } = assessJapaneseTextFit(
        textOf(item),
        item.level,
        vocabKnowledge,
        grammarProgress,
      );
      const progress = readingProgress[keyOf(item)];
      return { item, unknownCount, totalWords, solvedAt: progress?.passed ? progress.completedAt : '' };
    })
    .filter((x) => x.unknownCount <= Math.max(6, x.totalWords * 0.35))
    .sort((a, b) => a.solvedAt.localeCompare(b.solvedAt) || a.unknownCount - b.unknownCount);
  return fitting[0]?.item ?? null;
}

function countPracticedTopics(grammarProgress: Record<string, GrammarProgress>): number {
  return Object.values(grammarProgress).filter((p) => p.mastery >= 1).length;
}

function buildListeningExtra(input: DailyExtraInput): DailyExtra | null {
  if (countPracticedTopics(input.grammarProgress) < LISTENING_UNLOCK) return null;
  const item = pickText(LISTENING_BANK, (i) => i.transcriptRuby, (i) => `listen:${i.id}`, input);
  if (!item) return null;
  return {
    id: `extra-${item.id}`,
    kind: 'listening',
    level: item.level,
    titleRuby: item.titleDe,
    introDe: item.situationDe,
    textRuby: item.transcriptRuby,
    spokenJp: item.spokenJp,
    questions: [
      {
        id: item.id,
        promptDe: item.questionDe,
        choices: item.choices.map((value) => ({ value })),
        answer: item.answer,
        explanationDe: item.explanationDe,
      },
    ],
    progressKey: `listen:${item.id}`,
    textVocabKeys: extractVocabKeysFromJapaneseText(item.transcriptRuby),
  };
}

function buildReadingExtra(input: DailyExtraInput): DailyExtra | null {
  if (countPracticedTopics(input.grammarProgress) < READING_UNLOCK) return null;
  const passage = pickText(READING_BANK, (p) => p.textJp, (p) => p.id, input);
  if (!passage) return null;
  return {
    id: `extra-${passage.id}`,
    kind: 'reading',
    level: passage.level,
    titleRuby: passage.title,
    introDe: passage.summaryDe,
    textRuby: passage.textJp,
    questions: passage.questions.map((q) => ({
      id: q.id,
      promptDe: q.questionDe,
      choices: q.choices.map((value) => ({ value })),
      answer: q.answer,
      explanationDe: q.explanationDe,
    })),
    progressKey: passage.id,
    textVocabKeys: extractVocabKeysFromJapaneseText(passage.textJp),
  };
}

/** Picks up to `count` different kinds of tasks that fit what has been learned so far. */
export function buildDailyExtras(
  input: DailyExtraInput,
  count = 2,
  rng: () => number = Math.random,
): DailyExtra[] {
  const builders = [
    () => buildVocabExtra(input, rng),
    () => buildConjugationExtra(input, rng),
    () => buildListeningExtra(input),
    () => buildReadingExtra(input),
  ];
  const extras: DailyExtra[] = [];
  for (const build of shuffled(builders, rng)) {
    if (extras.length >= count) break;
    const extra = build();
    if (extra) extras.push(extra);
  }
  return extras;
}
