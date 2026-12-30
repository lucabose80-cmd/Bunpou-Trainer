import type { DayStart } from '../utils/dailyStage';
import type { ReadTime } from '../utils/readSpeed';

export type JlptLevel = 'N5' | 'N4';

export type ExerciseType = 'cloze' | 'translate' | 'puzzle' | 'fix' | 'dialogue' | 'own';

export type GrammarCategoryId =
  | 'particles'
  | 'verbs'
  | 'requests'
  | 'reasons'
  | 'conditions'
  | 'nuance';

export interface GrammarCategory {
  id: GrammarCategoryId;
  labelDe: string;
  labelJp: string;
  descriptionDe: string;
}

export interface GrammarExample {
  jp: string; // Supports inline furigana: 漢字[かんじ]
  de: string;
}

// pattern, summaryDe, formation und tipDe: Kanji immer als 漢字[かんじ] annotieren.
export interface GrammarPoint {
  id: string;
  level: JlptLevel;
  category: GrammarCategoryId;
  pattern: string;
  reading: string;
  titleDe: string;
  summaryDe: string;
  formation: string;
  tipDe: string;
  examples: GrammarExample[];
}

export interface VocabHint {
  jp: string;
  de: string;
}

// hint und explanationDe: Kanji immer als 漢字[かんじ] annotieren.
interface BaseExercise {
  id: string;
  grammarId: string;
  type: ExerciseType;
  hint: string;
  explanationDe: string;
  isGenerated?: boolean;
  vocabIds?: string[];
}

export interface ClozeExercise extends BaseExercise {
  type: 'cloze';
  promptDe: string;
  sentenceBefore: string;
  sentenceAfter: string;
  cue: string;
  acceptedAnswers: string[];
  acceptedKana: string[];
  displayAnswer: string;
}

export interface TranslateExercise extends BaseExercise {
  type: 'translate';
  promptDe: string;
  vocabHints: VocabHint[];
  acceptedAnswers: string[];
  acceptedKana: string[];
  displayAnswer: string;
}

export interface PuzzleExercise extends BaseExercise {
  type: 'puzzle';
  promptDe: string;
  tokens: string[]; // Correct order, inline ruby allowed
  distractor?: string;
}

export interface FixExercise extends BaseExercise {
  type: 'fix';
  promptDe: string;
  segments: string[];
  errorIndex: number;
  acceptedFixes: string[];
  acceptedFixesKana: string[];
  displayFix: string;
  correctedFullSentence: string;
}

export interface DialogueExercise extends BaseExercise {
  type: 'dialogue';
  contextDe: string;
  speakerA: {
    name: string;
    jp: string;
    de: string;
  };
  replyGoalDe: string;
  vocabHints?: VocabHint[];
  acceptedAnswers: string[];
  acceptedKana: string[];
  displayAnswer: string;
}

/** The learner writes a sentence of their own with the grammar point; there is no fixed solution. */
export interface OwnSentenceExercise extends BaseExercise {
  type: 'own';
  promptDe: string;
  /** Small helper words; at least one has to be used. */
  vocabHints: VocabHint[];
  /** One possible sentence. */
  displayAnswer: string;
  exampleDe: string;
}

export type Exercise =
  | ClozeExercise
  | TranslateExercise
  | PuzzleExercise
  | FixExercise
  | DialogueExercise
  | OwnSentenceExercise;

export interface GrammarProgress {
  mastery: number; // 0 (neu) to 5 (gemeistert)
  correctCount: number;
  wrongCount: number;
  streak: number;
  lastPracticedAt: string | null;
  nextDueAt: string | null;
  /** Mastery at the start of the last practice day: it changes by one level per day at most. */
  dayStart?: DayStart;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  answered: number;
  correct: number;
}

export type ColorSchemePreference = 'system' | 'light' | 'dark';

/** How a word is shown whose kanji are not all learned in the Kanji-Trainer; `all_furigana` adds readings to learned ones too. */
export type UnknownKanjiMode = 'hiragana' | 'furigana' | 'all_furigana';

export type VocabHelpMode = 'dynamic' | 'always' | 'off';

export type TtsSpeed = 'slow' | 'normal';

export interface VocabProgress {
  exposures: number;
  lookups: number;
  known: boolean;
  lastSeenAt: string | null;
  /** Letzter Neubeginn des Zählers (nachgeschlagen oder abgehakt); fehlt in Ständen älterer Versionen. */
  resetAt?: string | null;
  /** Ohne Hilfe gelesen, je App; die Summe ist `exposures`. */
  seen?: { before: number; kanji: number; bunpou: number };
  /** Nächste Wiederholung eines gekonnten Worts; fehlt, solange es noch nie wiederholt wurde. */
  review?: VocabReview | null;
}

export interface VocabReview {
  /** So viele Wiederholungen haben hintereinander geklappt. */
  step: number;
  dueAt: string;
  at: string;
}

export interface HistoryDayStats {
  answered: number;
  correct: number;
}

export interface ReadingPassageProgress {
  bestScore: number;
  total: number;
  passed: boolean;
  completedAt: string;
  /** Times of reading the text again after it was solved. */
  readTimes?: ReadTime[];
}

export interface AppSettings {
  vocabHelpMode: VocabHelpMode;
  romajiConverterEnabled: boolean;
  dailyGoal: number;
  levelFilter: 'all' | JlptLevel;
  colorScheme: ColorSchemePreference;
  ttsSpeed: TtsSpeed;
  autoSpeak: boolean;
  hapticsEnabled: boolean;
}

export interface UserState {
  version: number;
  progress: Record<string, GrammarProgress>;
  vocabKnowledge: Record<string, VocabProgress>;
  completedStaticIds: string[];
  recentExerciseIds: string[];
  seenIntroIds: string[];
  streakDays: number;
  lastActiveDate: string | null;
  todayStats: DailyStats;
  history: Record<string, HistoryDayStats>;
  totalAnswered: number;
  totalCorrect: number;
  passedChecks: JlptLevel[];
  readingProgress: Record<string, ReadingPassageProgress>;
  updatedAt: string;
  /** Letztes Zurücksetzen, gilt für Kanji- und Bunpou-Trainer gemeinsam; älterer Fortschritt zählt nicht mehr. */
  resetAt?: string | null;
  settings: AppSettings;
}

export type SessionMode = 'daily' | 'weak' | 'quick5' | 'topic' | 'category' | 'endless' | 'level_check';

export interface SessionConfig {
  mode: SessionMode;
  levelFilter: 'all' | JlptLevel;
  topicId?: string;
  categoryId?: GrammarCategoryId;
  count?: number;
  checkLevel?: JlptLevel;
  /** Checks after a long break what is still known. */
  catchUp?: boolean;
}
