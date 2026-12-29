import { describe, expect, it } from 'vitest';
import { GRAMMAR_POINTS } from '../../data';
import { EXAM_PARTS } from '../../data/exam';
import { JLPT_KANJI } from '../../data/jlptKanji';
import { LISTENING_BANK } from '../../data/listeningBank';
import { READING_BANK } from '../../data/readingBank';
import { FULL_VOCAB_LIST } from '../../data/vocabBank';
import { ReadingPassageProgress } from '../../types/grammar';
import { examReadiness, examSectionKey, grammarAppShares, ReadinessInput } from '../examReadiness';

const EMPTY: ReadinessInput = { knownKanji: new Set(), vocabKnowledge: {}, grammarProgress: {}, readingProgress: {} };
const result = (bestScore: number, total: number): ReadingPassageProgress => ({
  bestScore,
  total,
  passed: bestScore / total >= 0.66,
  completedAt: '2026-12-29T00:00:00.000Z',
});
const vocab = (level: string) =>
  Object.fromEntries(
    FULL_VOCAB_LIST.filter((v) => v.level === level).map((v) => [v.jp, { exposures: 3, lookups: 0, known: true, lastSeenAt: null }]),
  );
const grammar = (level: string, mastery: number) =>
  Object.fromEntries(
    GRAMMAR_POINTS.filter((g) => g.level === level).map((g) => [
      g.id,
      { mastery, correctCount: 5, wrongCount: 0, streak: 5, lastPracticedAt: null, nextDueAt: null },
    ]),
  );
const area = (input: ReadinessInput, level: 'N5' | 'N4', id: string) =>
  examReadiness(level, input).areas.find((a) => a.id === id)!;

const N5_DONE: ReadinessInput = {
  knownKanji: new Set(JLPT_KANJI.N5),
  vocabKnowledge: vocab('N5'),
  grammarProgress: grammar('N5', 4),
  readingProgress: Object.fromEntries([
    ...READING_BANK.filter((p) => p.level === 'N5').map((p) => [p.id, result(3, 3)]),
    ...LISTENING_BANK.filter((p) => p.level === 'N5').map((p) => [`listen:${p.id}`, result(1, 1)]),
    ...EXAM_PARTS.map((p) => [`exam:N5:${p.id}`, result(10, 10)]),
  ]),
};

describe('exam readiness', () => {
  it('lists every kanji once', () => {
    const all = [...JLPT_KANJI.N5, ...JLPT_KANJI.N4];
    expect(new Set(all).size).toBe(all.length);
    // The Kanji-Trainer tests the same numbers for its list.
    expect([[...JLPT_KANJI.N5].length, [...JLPT_KANJI.N4].length]).toEqual([133, 166]);
  });

  it('goes from 0 to 100 percent', () => {
    expect(examReadiness('N5', EMPTY).percent).toBe(0);
    expect(examReadiness('N5', N5_DONE).percent).toBe(100);
  });

  it('counts N5 towards N4, but not the N5 texts and recordings', () => {
    const n4 = examReadiness('N4', N5_DONE);
    expect(n4.areas.filter((a) => a.share > 0).map((a) => a.id)).toEqual(['kanji', 'vocab', 'grammar']);
    expect(n4.percent).toBeGreaterThan(0);
    expect(n4.percent).toBeLessThan(50);
  });

  it('weights each section of the exam with one third', () => {
    expect(examReadiness('N5', { ...EMPTY, knownKanji: N5_DONE.knownKanji, vocabKnowledge: N5_DONE.vocabKnowledge }).percent).toBe(33);
    expect(examReadiness('N5', { ...EMPTY, knownKanji: N5_DONE.knownKanji }).percent).toBe(16);
  });

  it('ignores kanji above N4 and grammar that is not mastered', () => {
    const input = { ...EMPTY, knownKanji: new Set('鬱薔薇'), grammarProgress: grammar('N5', 3) };
    expect(examReadiness('N5', input).percent).toBe(0);
  });

  it('hands the Kanji-Trainer the shares it cannot know', () => {
    const shares = grammarAppShares(N5_DONE.grammarProgress, N5_DONE.readingProgress);
    expect(shares.N5).toEqual({ grammar: 1, reading: 1, listening: 1 });
    expect(shares.N4).toMatchObject({ reading: 0, listening: 0 });
    expect(shares.N4.grammar).toBeGreaterThan(0);
  });

  it('takes the better one of practice by type and a whole section', () => {
    const readingProgress = { 'exam:N5:listenTask': result(8, 10), [examSectionKey('N5', 'listening')]: result(12, 24) };
    expect(area({ ...EMPTY, readingProgress }, 'N5', 'listening')).toMatchObject({ exam: 0.5, share: 0.25 });
  });
});
