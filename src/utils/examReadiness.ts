import { GRAMMAR_POINTS } from '../data';
import { EXAM_PARTS, ExamPart, ExamSection } from '../data/exam';
import { JLPT_KANJI } from '../data/jlptKanji';
import { LISTENING_BANK } from '../data/listeningBank';
import { READING_BANK } from '../data/readingBank';
import { FULL_VOCAB_LIST, VocabLevel } from '../data/vocabBank';
import { GrammarProgress, JlptLevel, ReadingPassageProgress, VocabProgress } from '../types/grammar';
import { isVocabKnown, normalizeVocabKey } from './vocabKnowledge';

export interface ReadinessInput {
  /** Learned kanji from the Kanji-Trainer. */
  knownKanji: Set<string>;
  /** Shared by both apps. */
  vocabKnowledge: Record<string, VocabProgress>;
  grammarProgress: Record<string, GrammarProgress>;
  readingProgress: Record<string, ReadingPassageProgress>;
}

export interface ReadinessArea {
  id: 'kanji' | 'vocab' | 'grammar' | 'reading' | 'listening';
  labelDe: string;
  done: number;
  total: number;
  /** Best result in matching exam questions, 0 to 1; only for skills that cannot be counted as learned. */
  exam?: number;
  /** 0 to 1 */
  share: number;
}

export interface ExamReadiness {
  /** 0 to 100, rounded down so that 100 means everything is done. */
  percent: number;
  areas: ReadinessArea[];
}

export const examSectionKey = (level: JlptLevel, id: ExamSection) => `exam:${level}:section:${id}`;

const READING_PARTS: ExamPart[] = ['shortText', 'midText', 'infoSearch'];
const LISTENING_PARTS: ExamPart[] = ['listenTask', 'listenPoint', 'listenUtterance', 'listenResponse'];

/** Each of the three exam sections counts one third, like the points of listening (60 of 180). Must match `examReadiness.ts` in the Kanji-Trainer, so that both apps show the same percentage. */
const WEIGHTS: Record<ReadinessArea['id'], number> = {
  kanji: 1 / 6,
  vocab: 1 / 6,
  grammar: 1 / 6,
  reading: 1 / 6,
  listening: 1 / 3,
};

export const toPercent = (share: number) => Math.floor(share * 100 + 1e-9);

/** Estimates how much of an exam is covered. N4 builds on N5, so it asks for the kanji, words and grammar of both. */
export function examReadiness(level: JlptLevel, input: ReadinessInput): ExamReadiness {
  const { knownKanji, vocabKnowledge, grammarProgress, readingProgress } = input;
  const included = (l: VocabLevel) => l === 'N5' || l === level;

  const learned = (id: ReadinessArea['id'], labelDe: string, items: string[], isDone: (item: string) => boolean): ReadinessArea => {
    const done = items.filter(isDone).length;
    return { id, labelDe, done, total: items.length, share: done / Math.max(1, items.length) };
  };

  const best = (key: string) => {
    const p = readingProgress[key];
    return p ? Math.min(1, p.bestScore / Math.max(1, p.total)) : 0;
  };
  /** Half for the exercises of the app, half for exam questions: practised by type or as a whole section. */
  const skill = (id: ReadinessArea['id'], labelDe: string, keys: string[], section: ExamSection, partIds: ExamPart[]): ReadinessArea => {
    const exercises = learned(id, labelDe, keys, (key) => Boolean(readingProgress[key]?.passed));
    const parts = EXAM_PARTS.filter((p) => partIds.includes(p.id) && p.count[level] > 0);
    const practised = parts.reduce((sum, p) => sum + best(`exam:${level}:${p.id}`), 0) / Math.max(1, parts.length);
    const exam = Math.max(practised, best(examSectionKey(level, section)));
    return { ...exercises, exam, share: (exercises.share + exam) / 2 };
  };

  const kanji = [...JLPT_KANJI.N5, ...(level === 'N4' ? JLPT_KANJI.N4 : '')];
  const words = [...new Set(FULL_VOCAB_LIST.filter((v) => included(v.level)).map((v) => normalizeVocabKey(v.jp)))];
  const grammar = GRAMMAR_POINTS.filter((g) => included(g.level)).map((g) => g.id);
  const texts = READING_BANK.filter((p) => p.level === level).map((p) => p.id);
  const recordings = LISTENING_BANK.filter((p) => p.level === level).map((p) => `listen:${p.id}`);

  const areas = [
    learned('kanji', 'Kanji', kanji, (k) => knownKanji.has(k)),
    learned('vocab', 'Vokabeln', words, (w) => isVocabKnown(vocabKnowledge, w)),
    learned('grammar', 'Grammatik', grammar, (id) => (grammarProgress[id]?.mastery ?? 0) >= 4),
    skill('reading', 'Lesen', texts, 'grammar', READING_PARTS),
    skill('listening', 'Hören', recordings, 'listening', LISTENING_PARTS),
  ];
  return { percent: toPercent(areas.reduce((sum, a) => sum + a.share * WEIGHTS[a.id], 0)), areas };
}

export type GrammarAppShares = Record<'grammar' | 'reading' | 'listening', number>;

/** What only this app knows. The Kanji-Trainer reads it from the cloud backup and adds its kanji and the shared words. */
export function grammarAppShares(
  grammarProgress: ReadinessInput['grammarProgress'],
  readingProgress: ReadinessInput['readingProgress'],
): Record<JlptLevel, GrammarAppShares> {
  const shares = (level: JlptLevel) => {
    const { areas } = examReadiness(level, { knownKanji: new Set(), vocabKnowledge: {}, grammarProgress, readingProgress });
    const share = (id: ReadinessArea['id']) => areas.find((a) => a.id === id)!.share;
    return { grammar: share('grammar'), reading: share('reading'), listening: share('listening') };
  };
  return { N5: shares('N5'), N4: shares('N4') };
}
