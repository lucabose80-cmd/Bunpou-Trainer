import {
  AudioLine,
  EXAM_PART_BY_ID,
  EXAM_PARTS,
  ExamPart,
  examPool,
  ExamQuestion,
  ExamSection,
} from '../data/exam';
import { JlptLevel } from '../types/grammar';
import { createRandom, seedFrom, shuffle } from './random';

/** A question as shown: choices in random order and the position of the right one. */
export interface ExamItem extends ExamQuestion {
  shown: string[];
  correct: number;
}

/** The order of the choices depends only on the seed and the question. */
function toItem(question: ExamQuestion, seed: number): ExamItem {
  // Letters of a notice (A to D) stay in order; their rows are mixed already.
  const letters = question.choices.every((choice) => /^[A-D①-④]$/.test(choice));
  const shown = letters
    ? [...question.choices].sort()
    : shuffle(question.choices, createRandom(seed ^ seedFrom(question.id)));
  return { ...question, shown, correct: shown.indexOf(question.choices[0]) };
}

/** When a question was last seen, by id. */
export type SeenQuestions = Record<string, number>;

function questionGroups(level: JlptLevel, part: ExamPart): ExamQuestion[][] {
  const groups = new Map<string, ExamQuestion[]>();
  for (const q of examPool()) {
    if (q.level !== level || q.part !== part) continue;
    groups.set(q.groupId, [...(groups.get(q.groupId) ?? []), q]);
  }
  return [...groups.values()];
}

/** New questions come first, then the ones that were seen longest ago. */
function pickPart(
  level: JlptLevel,
  part: ExamPart,
  count: number,
  random: () => number,
  seen: SeenQuestions,
  usedTopics: Set<string>,
): ExamQuestion[] {
  const lastSeen = (group: ExamQuestion[]) => Math.max(...group.map((q) => seen[q.id] ?? 0));
  const candidates = shuffle(questionGroups(level, part), random).sort((a, b) => lastSeen(a) - lastSeen(b));
  const picked: ExamQuestion[] = [];
  const take = (allowRepeatedTopic: boolean) => {
    for (const group of candidates) {
      if (picked.length + group.length > count || picked.includes(group[0])) continue;
      const topics = group.flatMap((q) => q.topics ?? []);
      if (!allowRepeatedTopic && topics.some((t) => usedTopics.has(t))) continue;
      topics.forEach((t) => usedTopics.add(t));
      picked.push(...group);
    }
  };
  take(false);
  take(true);
  return picked;
}

export function buildPractice(level: JlptLevel, part: ExamPart, seed: number, seen: SeenQuestions): ExamItem[] {
  return pickPart(level, part, 10, createRandom(seed), seen, new Set()).map((q) => toItem(q, seed));
}

/** Chooses the questions of a new exam. */
export function pickExam(level: JlptLevel, seed: number, seen: SeenQuestions): string[] {
  const random = createRandom(seed);
  const usedTopics = new Set<string>();
  return EXAM_PARTS.filter((part) => part.count[level] > 0).flatMap((part) =>
    pickPart(level, part.id, part.count[level], random, seen, usedTopics).map((q) => q.id),
  );
}

/** Restores the questions of an exam from their ids; unknown ids are left out. */
export function examItems({ questionIds, seed }: Pick<SavedExam, 'questionIds' | 'seed'>): Record<ExamSection, ExamItem[]> {
  const byId = new Map(examPool().map((q) => [q.id, q]));
  const exam: Record<ExamSection, ExamItem[]> = { vocab: [], grammar: [], listening: [] };
  for (const id of questionIds) {
    const question = byId.get(id);
    if (question) exam[examPartInfo(question.part).section].push(toItem(question, seed));
  }
  return exam;
}

/** How many exams can still be filled with new questions only. */
export function newExamsLeft(level: JlptLevel, seen: SeenQuestions): number {
  return Math.min(
    ...EXAM_PARTS.filter((part) => part.count[level] > 0).map((part) => {
      const unseen = questionGroups(level, part.id).filter((group) => group.every((q) => !seen[q.id]));
      return Math.floor(unseen.flat().length / part.count[level]);
    }),
  );
}

/** Everything that is read aloud, including choices that are not printed. */
export function audioScript(item: ExamItem): AudioLine[] {
  const lines = item.audio ?? [];
  if (!item.choicesHidden) return lines;
  const numbers = ['一番[いちばん]', '二番[にばん]', '三番[さんばん]'];
  const voice = item.audio?.[0]?.voice === 'M' ? 'F' : 'M';
  return [
    ...lines,
    ...item.shown.flatMap((choice, i): AudioLine[] => [
      { voice: 'N', jp: `${numbers[i]}。` },
      { voice, jp: choice },
    ]),
  ];
}

export interface ExamScore {
  sections: Record<ExamSection, { correct: number; total: number }>;
  /** Linear estimate; the real exam weights questions by difficulty. */
  languagePoints: number;
  listeningPoints: number;
  totalPoints: number;
  passPoints: number;
  passed: boolean;
}

/** Pass marks of the JLPT: total 80 (N5) or 90 (N4) of 180, at least 38 of 120 and 19 of 60. */
export function scoreExam(
  level: JlptLevel,
  exam: Record<ExamSection, ExamItem[]>,
  answers: Record<string, number>,
): ExamScore {
  const count = (section: ExamSection) => ({
    correct: exam[section].filter((q) => answers[q.id] === q.correct).length,
    total: exam[section].length,
  });
  const sections = { vocab: count('vocab'), grammar: count('grammar'), listening: count('listening') };
  const languageTotal = sections.vocab.total + sections.grammar.total;
  const languagePoints = Math.round(((sections.vocab.correct + sections.grammar.correct) / Math.max(1, languageTotal)) * 120);
  const listeningPoints = Math.round((sections.listening.correct / Math.max(1, sections.listening.total)) * 60);
  const totalPoints = languagePoints + listeningPoints;
  const passPoints = level === 'N5' ? 80 : 90;
  return {
    sections,
    languagePoints,
    listeningPoints,
    totalPoints,
    passPoints,
    passed: totalPoints >= passPoints && languagePoints >= 38 && listeningPoints >= 19,
  };
}

export interface SavedExam {
  level: JlptLevel;
  questionIds: string[];
  /** Fixes the order of the choices. */
  seed: number;
  section: ExamSection;
  remainingSeconds: number;
  answers: Record<string, number>;
  /** Recordings are played once per exam. */
  played: string[];
}

const STORAGE_KEY = 'bunpou-exam-v2';
const SEEN_KEY = 'bunpou-exam-seen-v1';

/** An unfinished exam survives a closed app; the clock stops meanwhile. */
export function loadSavedExam(): SavedExam | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as SavedExam | null;
    if (!saved || !['N5', 'N4'].includes(saved.level) || typeof saved.seed !== 'number') return null;
    if (!saved.answers || !Array.isArray(saved.played) || !(saved.remainingSeconds > 0)) return null;
    // After an update of the questions an old exam may no longer be complete.
    if (!Array.isArray(saved.questionIds)) return null;
    if (Object.values(examItems(saved)).flat().length !== saved.questionIds.length) return null;
    return ['vocab', 'grammar', 'listening'].includes(saved.section) ? saved : null;
  } catch {
    return null;
  }
}

export function storeExam(exam: SavedExam | null): void {
  try {
    if (exam) localStorage.setItem(STORAGE_KEY, JSON.stringify(exam));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Without storage the exam only lives as long as the page.
  }
}

export function loadSeenQuestions(): SeenQuestions {
  try {
    const seen: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '{}');
    return seen && typeof seen === 'object' ? (seen as SeenQuestions) : {};
  } catch {
    return {};
  }
}

export function markSeen(ids: string[]): void {
  try {
    const now = Date.now();
    localStorage.setItem(SEEN_KEY, JSON.stringify({ ...loadSeenQuestions(), ...Object.fromEntries(ids.map((id) => [id, now])) }));
  } catch {
    // Without storage every exam is a random choice.
  }
}

export const examPartInfo = (part: ExamPart) => EXAM_PART_BY_ID.get(part)!;
