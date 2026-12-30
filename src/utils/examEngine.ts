import {
  AudioLine,
  EXAM_PART_BY_ID,
  EXAM_PARTS,
  EXAM_SECTIONS,
  ExamPart,
  EXAM_TEMPLATES,
  ExamQuestion,
  ExamSection,
  fixedQuestions,
  questionById,
} from '../data/exam';
import { ExamTemplate, generate } from '../data/exam/generatorTools';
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

/** When a question was last seen, by `seenKey`. */
export type SeenQuestions = Record<string, number>;

/** What is remembered about a question: its content, however it was numbered. */
export const seenKey = (question: ExamQuestion) => question.seenKey ?? question.id;

type Candidate = { questions: ExamQuestion[]; lastSeen: number };

const candidate = (questions: ExamQuestion[], seen: SeenQuestions): Candidate => ({
  questions,
  lastSeen: Math.max(...questions.map((q) => seen[seenKey(q)] ?? 0)),
});

function fixedCandidates(level: JlptLevel, part: ExamPart, seen: SeenQuestions): Candidate[] {
  const groups = new Map<string, ExamQuestion[]>();
  for (const q of fixedQuestions().values()) {
    if (q.level !== level || q.part !== part) continue;
    groups.set(q.groupId, [...(groups.get(q.groupId) ?? []), q]);
  }
  return [...groups.values()].map((questions) => candidate(questions, seen));
}

const ATTEMPTS = 25;

/** New versions of a template with different topics; known ones only if it has nothing new left. */
function freshVersions(template: ExamTemplate, random: () => number, seen: SeenQuestions): Candidate[] {
  const byTopic = new Map<string, Candidate>();
  let isNew = 0;
  for (let i = 0; i < ATTEMPTS * template.draws && isNew < template.draws; i += 1) {
    const questions = generate(template, Math.floor(random() * 2 ** 31));
    if (!questions) continue;
    const next = candidate(questions, seen);
    const topic = questions[0].topics!.join();
    const known = byTopic.get(topic);
    if (known && known.lastSeen <= next.lastSeen) continue;
    byTopic.set(topic, next);
    if (next.lastSeen === 0) isNew += 1;
  }
  return [...byTopic.values()];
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
  const generated = EXAM_TEMPLATES
    .filter((t) => t.level === level && t.part === part)
    .flatMap((t) => freshVersions(t, random, seen));
  const candidates = shuffle([...fixedCandidates(level, part, seen), ...generated], random)
    .sort((a, b) => a.lastSeen - b.lastSeen);
  const picked: ExamQuestion[] = [];
  const take = (allowRepeatedTopic: boolean, onlyNew: boolean) => {
    for (const { questions, lastSeen } of candidates) {
      if (picked.length + questions.length > count || picked.includes(questions[0])) continue;
      if (onlyNew && lastSeen > 0) continue;
      const topics = questions.flatMap((q) => q.topics ?? []);
      if (!allowRepeatedTopic && topics.some((t) => usedTopics.has(t))) continue;
      topics.forEach((t) => usedTopics.add(t));
      picked.push(...questions);
    }
  };
  take(false, true);
  take(false, false);
  take(true, false);
  return picked;
}

export function buildPractice(level: JlptLevel, part: ExamPart, seed: number, seen: SeenQuestions): ExamItem[] {
  return pickPart(level, part, 10, createRandom(seed), seen, new Set()).map((q) => toItem(q, seed));
}

/** Chooses the questions of a new exam, or of only some of its sections. */
export function pickExam(
  level: JlptLevel,
  seed: number,
  seen: SeenQuestions,
  sections: ExamSection[] = EXAM_SECTIONS.map((s) => s.id),
): string[] {
  const random = createRandom(seed);
  const usedTopics = new Set<string>();
  return EXAM_PARTS.filter((part) => part.count[level] > 0 && sections.includes(part.section)).flatMap((part) =>
    pickPart(level, part.id, part.count[level], random, seen, usedTopics).map((q) => q.id),
  );
}

/** Restores the questions of an exam from their ids; unknown ids are left out. */
export function examItems({ questionIds, seed }: Pick<SavedExam, 'questionIds' | 'seed'>): Record<ExamSection, ExamItem[]> {
  const exam: Record<ExamSection, ExamItem[]> = { vocab: [], grammar: [], listening: [] };
  for (const id of questionIds) {
    const question = questionById(id);
    if (question) exam[examPartInfo(question.part).section].push(toItem(question, seed));
  }
  return exam;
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
  /** All three for a whole exam, otherwise the ones that are tested alone. */
  sections: ExamSection[];
  /** The section that is open now. */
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
    return Array.isArray(saved.sections) && saved.sections.includes(saved.section) ? saved : null;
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

/** Forgets the unfinished exam and which questions have come up. */
export function clearExamData(): void {
  storeExam(null);
  try {
    localStorage.removeItem(SEEN_KEY);
  } catch {
    // Without storage there is nothing to forget.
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

/** Enough for about sixty exams; what was seen before that may come back. */
const MAX_SEEN = 5000;

export function markSeen(questions: ExamQuestion[]): void {
  try {
    const now = Date.now();
    const seen = { ...loadSeenQuestions(), ...Object.fromEntries(questions.map((q) => [seenKey(q), now])) };
    const latest = Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, MAX_SEEN);
    localStorage.setItem(SEEN_KEY, JSON.stringify(Object.fromEntries(latest)));
  } catch {
    // Without storage every exam is a random choice.
  }
}

export const examPartInfo = (part: ExamPart) => EXAM_PART_BY_ID.get(part)!;
