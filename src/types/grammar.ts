export type JlptLevel = 'N5' | 'N4';

export type ExerciseType = 'cloze' | 'translate' | 'puzzle' | 'fix' | 'dialogue';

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

export type Exercise =
  | ClozeExercise
  | TranslateExercise
  | PuzzleExercise
  | FixExercise
  | DialogueExercise;

export interface GrammarProgress {
  mastery: number; // 0 (neu) to 5 (gemeistert)
  correctCount: number;
  wrongCount: number;
  streak: number;
  lastPracticedAt: string | null;
  nextDueAt: string | null;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  answered: number;
  correct: number;
}

export type ColorSchemePreference = 'system' | 'light' | 'dark';

export type UnknownKanjiMode = 'furigana' | 'hiragana' | 'all_furigana';

export type VocabHelpMode = 'dynamic' | 'always' | 'off';

export type TtsSpeed = 'slow' | 'normal';

export interface VocabProgress {
  exposures: number;
  lookups: number;
  known: boolean;
  lastSeenAt: string | null;
}

export interface AppSettings {
  furiganaEnabled: boolean;
  unknownKanjiMode: UnknownKanjiMode;
  vocabHelpMode: VocabHelpMode;
  romajiConverterEnabled: boolean;
  dailyGoal: number;
  levelFilter: 'all' | JlptLevel;
  colorScheme: ColorSchemePreference;
  ttsSpeed: TtsSpeed;
  autoSpeak: boolean;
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
  totalAnswered: number;
  totalCorrect: number;
  settings: AppSettings;
}

export type SessionMode = 'daily' | 'weak' | 'quick5' | 'topic' | 'category' | 'endless';

export interface SessionConfig {
  mode: SessionMode;
  levelFilter: 'all' | JlptLevel;
  topicId?: string;
  categoryId?: GrammarCategoryId;
  count?: number;
}
