import {
  AudioLine,
  EXAM_PART_BY_ID,
  EXAM_PARTS,
  EXAM_QUESTIONS,
  ExamPart,
  ExamQuestion,
  ExamSection,
} from '../data/exam';
import { JlptLevel } from '../types/grammar';

/** Small seeded generator: a saved exam is rebuilt from its seed after a restart. */
function createRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** A question as shown: choices in random order and the position of the right one. */
export interface ExamItem extends ExamQuestion {
  shown: string[];
  correct: number;
}

function toItem(question: ExamQuestion, random: () => number): ExamItem {
  const shown = shuffle(question.choices, random);
  return { ...question, shown, correct: shown.indexOf(question.choices[0]) };
}

/** The word a kanji question asks for, so reading and spelling of one word never meet in an exam. */
const kanjiRow = (q: ExamQuestion) => q.explanationDe;

function pickPart(
  level: JlptLevel,
  part: ExamPart,
  count: number,
  random: () => number,
  usedKanji: Set<string>,
): ExamItem[] {
  const groups = new Map<string, ExamQuestion[]>();
  for (const q of EXAM_QUESTIONS) {
    if (q.level !== level || q.part !== part) continue;
    if ((part === 'kanjiReading' || part === 'orthography') && usedKanji.has(kanjiRow(q))) continue;
    groups.set(q.groupId, [...(groups.get(q.groupId) ?? []), q]);
  }
  const picked: ExamQuestion[] = [];
  for (const group of shuffle([...groups.values()], random)) {
    if (picked.length >= count) break;
    if (picked.length + group.length <= count) picked.push(...group);
  }
  if (part === 'kanjiReading' || part === 'orthography') picked.forEach((q) => usedKanji.add(kanjiRow(q)));
  return picked.map((q) => toItem(q, random));
}

export function buildPractice(level: JlptLevel, part: ExamPart, seed: number): ExamItem[] {
  return pickPart(level, part, 10, createRandom(seed), new Set());
}

export function buildExam(level: JlptLevel, seed: number): Record<ExamSection, ExamItem[]> {
  const random = createRandom(seed);
  const usedKanji = new Set<string>();
  const exam: Record<ExamSection, ExamItem[]> = { vocab: [], grammar: [], listening: [] };
  for (const part of EXAM_PARTS) {
    if (part.count[level] > 0) {
      exam[part.section].push(...pickPart(level, part.id, part.count[level], random, usedKanji));
    }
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
  seed: number;
  section: ExamSection;
  remainingSeconds: number;
  answers: Record<string, number>;
  /** Recordings are played once per exam. */
  played: string[];
}

const STORAGE_KEY = 'bunpou-exam-v1';

/** An unfinished exam survives a closed app; the clock stops meanwhile. */
export function loadSavedExam(): SavedExam | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as SavedExam | null;
    if (!saved || !['N5', 'N4'].includes(saved.level) || typeof saved.seed !== 'number') return null;
    if (!saved.answers || !Array.isArray(saved.played) || !(saved.remainingSeconds > 0)) return null;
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

export const examPartInfo = (part: ExamPart) => EXAM_PART_BY_ID.get(part)!;
