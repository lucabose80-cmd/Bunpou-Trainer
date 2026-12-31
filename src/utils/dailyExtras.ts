import { buildVocabQuiz, VocabRow } from '../components/VocabView';
import { LISTENING_BANK } from '../data/listeningBank';
import { READING_BANK } from '../data/readingBank';
import { FormId } from '../data/formLessons';
import { FULL_VOCAB_LIST } from '../data/vocabBank';
import {
  GrammarExample,
  GrammarProgress,
  JlptLevel,
  ReadingPassageProgress,
  VocabProgress,
} from '../types/grammar';
import { assessJapaneseTextFit, getRecommendedJlptLevel } from './comprehensibleInput';
import { extractReadVocabKeys } from './vocabHints';
import { acceptedForms, buildFormQuestion, getFormProgress, getReviewForms, isFormDue } from './formDrill';
import { findForms, FORM_ID_PREFIX } from './verbForms';
import type { ReadTime } from './readSpeed';
import { pickShadowingSentences } from './shadowing';
import { isTtsSupported } from './tts';
import { getVocabProgress, isVocabDue, isVocabKnown } from './vocabKnowledge';

export type DailyExtraKind = 'vocab' | 'conjugation' | 'listening' | 'reading' | 'shadowing';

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
  /** The word is written in Japanese; there are no choices. */
  written?: boolean;
  /** Conjugation the answer counts for. */
  form?: FormId;
  answerRuby?: string;
  /** Right answers of a written conjugation. */
  accepted?: string[];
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
  /** A text solved before is read against the clock. */
  timed?: boolean;
  readTimes?: ReadTime[];
  /** Sentences to speak along with, instead of questions. */
  shadowing?: GrammarExample[];
}

export interface DailyExtraInput {
  levelFilter: 'all' | JlptLevel;
  grammarProgress: Record<string, GrammarProgress>;
  vocabKnowledge: Record<string, VocabProgress>;
  readingProgress: Record<string, ReadingPassageProgress>;
  learnedForms: ReadonlySet<FormId>;
}

/** So many grammar topics must have been answered correctly before a kind of text joins in. */
export const LISTENING_UNLOCK = 5;
export const READING_UNLOCK = 8;
const QUIZ_QUESTIONS = 2;
/** At most so many due words are asked in one session. */
const MAX_DUE_QUESTIONS = 6;
/** The same for due conjugations. */
const MAX_FORM_QUESTIONS = 6;
const SHADOWING_SENTENCES = 3;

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
    return [{ key: item.jp, ruby: item.ruby, de: item.de, level: item.level, status, progress, due: isVocabDue(vocabKnowledge, item.jp) }];
  });
  const questions = buildVocabQuiz(rows, levelFilter, Math.floor(rng() * 10_000))
    .filter((q) => q.choices.length >= 3)
    .slice(0, Math.max(QUIZ_QUESTIONS, Math.min(MAX_DUE_QUESTIONS, rows.filter((r) => r.due).length)));
  if (questions.length < QUIZ_QUESTIONS) return null;
  return {
    id: 'extra-vocab',
    kind: 'vocab',
    level: questions.every((q) => rows.find((r) => r.key === q.key)?.level === 'N4') ? 'N4' : 'N5',
    titleRuby: 'Wörter aus deinen Übungen',
    questions: questions.map((q) => ({
      id: `vocab-${q.key}`,
      promptDe: q.written ? `Schreib auf Japanisch: ${q.de}` : 'Was bedeutet dieses Wort?',
      wordRuby: q.ruby,
      ...(q.written ? { written: true, wordNote: q.de } : {}),
      choices: q.written ? [] : q.choices.map((value) => ({ value })),
      answer: q.de,
      speakText: q.ruby,
      vocabKey: q.key,
    })),
  };
}

const conjugationLevel = ({ levelFilter, grammarProgress }: DailyExtraInput) =>
  levelFilter === 'N5' || getRecommendedJlptLevel(grammarProgress) === 'N5' ? 'N5' : levelFilter;

/** Every due form once, the longest overdue first; one or two forms are asked with two words each. */
function buildConjugationExtra(input: DailyExtraInput, rng: () => number): DailyExtra | null {
  const { grammarProgress, learnedForms } = input;
  const level = conjugationLevel(input);
  const forms = getReviewForms(learnedForms, grammarProgress, level);
  if (forms.length === 0) return null;
  const due = forms.filter((id) => isFormDue(grammarProgress, id));
  const asked = due.length > 0 ? due.slice(0, MAX_FORM_QUESTIONS) : forms.slice(0, 1);
  const rounds = asked.length <= 2 ? [true, false] : [undefined];
  const usedWords = new Set<string>();
  const questions = asked.flatMap((id) =>
    rounds.map((exception): DailyExtraQuestion => {
      const q = buildFormQuestion(
        id,
        { level, stage: getFormProgress(grammarProgress, id).mastery, avoid: usedWords, exception },
        rng,
      );
      usedWords.add(q.base.dict);
      return {
        id: `conj-${id}-${q.base.dict}`,
        promptDe: `Bilde die ${q.targetLabel} von:`,
        wordRuby: q.base.ruby,
        wordNote: q.meaningDe,
        choices: q.written ? [] : q.choices.map((c) => ({ value: c.dict, ruby: c.ruby })),
        answer: q.answer.dict,
        answerRuby: q.answer.ruby,
        explanationDe: q.explanation.textDe,
        speakText: q.answer.kana,
        vocabKey: q.base.dict,
        form: id,
        ...(q.written ? { written: true, accepted: acceptedForms(q) } : {}),
      };
    }),
  );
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
  { levelFilter, grammarProgress, vocabKnowledge, readingProgress, learnedForms }: DailyExtraInput,
): T | null {
  const reachedN4 = levelFilter === 'N4' || getRecommendedJlptLevel(grammarProgress) === 'N4';
  const fitting = items
    .filter((item) => (levelFilter === 'all' ? item.level === 'N5' || reachedN4 : item.level === levelFilter))
    .filter((item) => findForms(textOf(item)).every((form) => learnedForms.has(form)))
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
  // Conjugations are kept in the same map, but are no topics.
  return Object.entries(grammarProgress).filter(([id, p]) => p.mastery >= 1 && !id.startsWith(FORM_ID_PREFIX)).length;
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
    textVocabKeys: extractReadVocabKeys(item.transcriptRuby),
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
    ...(input.readingProgress[passage.id]?.passed
      ? { timed: true, readTimes: input.readingProgress[passage.id].readTimes }
      : {}),
    textVocabKeys: extractReadVocabKeys(passage.textJp),
  };
}

function buildShadowingExtra({ levelFilter, grammarProgress }: DailyExtraInput, rng: () => number): DailyExtra | null {
  if (!isTtsSupported() || countPracticedTopics(grammarProgress) < LISTENING_UNLOCK) return null;
  const sentences = pickShadowingSentences(levelFilter, grammarProgress, SHADOWING_SENTENCES, rng);
  if (sentences.length < SHADOWING_SENTENCES) return null;
  return {
    id: 'extra-shadowing',
    kind: 'shadowing',
    level: levelFilter === 'N4' ? 'N4' : 'N5',
    titleRuby: 'Sprich mit',
    introDe: 'Sätze aus Themen, die du schon geübt hast.',
    questions: [],
    shadowing: sentences,
  };
}

/**
 * Picks different kinds of tasks that fit what has been learned so far. Due words and conjugations always come
 * first; if both are due, there is one task more, so that listening and reading still get their turn.
 */
export function buildDailyExtras(
  input: DailyExtraInput,
  count = 2,
  rng: () => number = Math.random,
): DailyExtra[] {
  const vocab = () => buildVocabExtra(input, rng);
  const conjugation = () => buildConjugationExtra(input, rng);
  const texts = [
    () => buildListeningExtra(input),
    () => buildReadingExtra(input),
    () => buildShadowingExtra(input, rng),
  ];
  const hasDueWords = FULL_VOCAB_LIST.some(
    (item) => (input.levelFilter === 'all' || item.level === input.levelFilter) && isVocabDue(input.vocabKnowledge, item.jp),
  );
  const hasDueForms = getReviewForms(input.learnedForms, input.grammarProgress, conjugationLevel(input)).some((id) =>
    isFormDue(input.grammarProgress, id),
  );
  const due = [...(hasDueWords ? [vocab] : []), ...(hasDueForms ? [conjugation] : [])];
  const rest = [...(hasDueWords ? [] : [vocab]), ...(hasDueForms ? [] : [conjugation]), ...texts];
  const limit = Math.max(count, due.length + 1);
  const extras: DailyExtra[] = [];
  for (const build of [...due, ...shuffled(rest, rng)]) {
    if (extras.length >= limit) break;
    const extra = build();
    if (extra) extras.push(extra);
  }
  return extras;
}
