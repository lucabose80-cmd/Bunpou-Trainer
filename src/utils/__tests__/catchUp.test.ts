import { describe, expect, it, vi } from 'vitest';
import { EXERCISES, GRAMMAR_POINTS } from '../../data';
import { FULL_VOCAB_LIST } from '../../data/vocabBank';
import { GrammarProgress, UserState } from '../../types/grammar';

vi.mock('../../firebase', () => ({ db: {}, auth: {} }));

const { buildCatchUpRound, getCatchUpPending, recordCatchUpGrammar } = await import('../catchUp');
const { findLearningPause } = await import('../learningPause');
const { overrideResultAsCorrect } = await import('../sessionEngine');
const { createDefaultState, getTodayKey } = await import('../storage');

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
const practiced = (mastery: number, n = 60): GrammarProgress => ({
  mastery, correctCount: 5, wrongCount: 0, streak: 5, lastPracticedAt: daysAgo(n), nextDueAt: daysAgo(n - 7),
});

function pausedState(topics: number, words: number, mastery = 5): UserState {
  const lastDay = getTodayKey(new Date(daysAgo(60)));
  return {
    ...createDefaultState(),
    lastActiveDate: lastDay,
    history: { [lastDay]: { answered: 9, correct: 9 } },
    progress: Object.fromEntries(GRAMMAR_POINTS.slice(0, topics).map((g) => [g.id, practiced(mastery)])),
    vocabKnowledge: Object.fromEntries(
      FULL_VOCAB_LIST.slice(0, words).map((v) => [v.jp, { exposures: 3, lookups: 0, known: true, lastSeenAt: daysAgo(60) }]),
    ),
  };
}
const pauseOf = (s: UserState) => findLearningPause(s.history, s.lastActiveDate, getTodayKey());

describe('catching up after a long break', () => {
  it('only asks what was known, one question per topic and word', () => {
    const learning = pausedState(5, 0, 2);
    expect(getCatchUpPending(learning, pauseOf(learning)).grammar).toEqual([]);

    const s = pausedState(GRAMMAR_POINTS.length, 30);
    const { exercises, extras } = buildCatchUpRound(s, pauseOf(s));
    expect(new Set(exercises.map((ex) => ex.grammarId)).size).toBe(6);
    expect(extras.flatMap((e) => e.questions)).toHaveLength(4);
  });

  it('finds an exercise for every topic, also when all hand-written ones are done', () => {
    const s = pausedState(GRAMMAR_POINTS.length, 0);
    for (const gp of GRAMMAR_POINTS) {
      const one = { ...s, progress: { [gp.id]: s.progress[gp.id] } };
      expect(buildCatchUpRound(one, pauseOf(one)).exercises).toHaveLength(1);
      const done = { ...one, completedStaticIds: EXERCISES.map((ex) => ex.id) };
      expect(buildCatchUpRound(done, pauseOf(done)).exercises).toHaveLength(1);
    }
  });

  it('sends forgotten topics back to learning and keeps the rest', () => {
    const [a, b] = GRAMMAR_POINTS;
    const before = pausedState(2, 0);
    let s = recordCatchUpGrammar(before, a.id, 'gen-1', false);
    s = recordCatchUpGrammar(s, b.id, 'gen-2', true);
    expect(s.progress[a.id].mastery).toBe(2);
    expect(s.progress[b.id].mastery).toBe(5);
    expect(getCatchUpPending(s, pauseOf(s)).grammar).toEqual([]);
    expect(overrideResultAsCorrect(s, a.id, before.progress[a.id]).progress[a.id].mastery).toBe(5);
  });
});
