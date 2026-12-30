import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GRAMMAR_POINTS } from '../../data';
import { VOCAB_DICTIONARY } from '../../data/vocabBank';
import type { UserState, VocabProgress } from '../../types/grammar';
import { mergeUserStateWithRemote } from '../cloudSync';
import { buildDailyExtras } from '../dailyExtras';
import { createRandom } from '../random';
import { addReadTime, mergeReadTimes, perMinute } from '../readSpeed';
import { recordExerciseResult, overrideResultAsCorrect } from '../sessionEngine';
import { pickShadowingSentences } from '../shadowing';
import { createDefaultState } from '../storage';
import { isWrittenVocabCorrect } from '../vocabWriting';

vi.mock('../../firebase', () => ({ db: {} }));

const HOUR = 60 * 60 * 1000;
const ID = GRAMMAR_POINTS[0].id;
const answer = (s: UserState, ...results: boolean[]) =>
  results.reduce((acc, ok) => recordExerciseResult(acc, ID, 'gen-x', ok), s);
const wait = (hours: number) => vi.setSystemTime(Date.now() + hours * HOUR);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 0, 4, 12));
});
afterEach(() => vi.useRealTimers());

describe('one level per day', () => {
  it('rises once, however often the topic is practiced', () => {
    let s = answer(createDefaultState(), true, true, true, true);
    expect(s.progress[ID].mastery).toBe(1);
    const due = s.progress[ID].nextDueAt;
    wait(1);
    expect(answer(s, true).progress[ID].nextDueAt).toBe(due);
    wait(23);
    s = answer(s, true, true);
    expect(s.progress[ID].mastery).toBe(2);
  });

  it('falls once per day and an override restores the level', () => {
    let s = answer(createDefaultState(), true);
    wait(24);
    s = answer(s, true);
    wait(24);
    const before = s.progress[ID];
    const wrong = answer(s, false, false);
    expect(wrong.progress[ID].mastery).toBe(1);
    expect(overrideResultAsCorrect(wrong, ID, before).progress[ID].mastery).toBe(3);
  });

  it('counts an overridden repeat only as an answer', () => {
    const wrong = answer(createDefaultState(), false);
    const after = overrideResultAsCorrect(wrong, ID, null);
    expect(after.progress).toBe(wrong.progress);
    expect(after.totalCorrect).toBe(wrong.totalCorrect + 1);
  });
});

describe('writing words', () => {
  it('accepts reading, kanji, romaji and long vowels in either spelling', () => {
    for (const typed of ['図書館', 'としょかん', 'toshokan']) {
      expect(isWrittenVocabCorrect(typed, '図書館', 'Bibliothek'), typed).toBe(true);
    }
    for (const typed of ['スーパー', 'すーぱー', 'suupaa', 'su-pa-']) {
      expect(isWrittenVocabCorrect(typed, 'スーパー', 'Supermarkt'), typed).toBe(true);
    }
    for (const typed of ['', 'としょか', 'すぱ']) {
      expect(isWrittenVocabCorrect(typed, '図書館', 'Bibliothek'), typed).toBe(false);
    }
  });

  it('can be solved for every word with its own reading', () => {
    const failing = VOCAB_DICTIONARY.filter((v) => !isWrittenVocabCorrect(v.reading, v.jp, v.de));
    expect(failing.map((v) => v.jp)).toEqual([]);
  });

  it('asks a word German to Japanese after its first review, and due words always first', () => {
    const old = '2026-11-01T10:00:00.000Z';
    const words: Record<string, VocabProgress> = Object.fromEntries(
      VOCAB_DICTIONARY.filter((v) => v.level === 'N5').slice(0, 30).map((v, i) => [
        v.jp,
        {
          exposures: 3, lookups: 0, known: true, lastSeenAt: i < 2 ? old : new Date().toISOString(),
          ...(i === 1 ? { review: { step: 0, dueAt: '2026-11-09T10:00:00.000Z', at: old } } : {}),
        },
      ]),
    );
    const [first] = buildDailyExtras(
      { levelFilter: 'all', grammarProgress: {}, vocabKnowledge: words, readingProgress: {}, learnedForms: new Set() },
      2,
      createRandom(3),
    );
    expect(first.kind).toBe('vocab');
    expect(first.questions.map((q) => [q.vocabKey, Boolean(q.written)])).toEqual([
      [Object.keys(words)[0], false],
      [Object.keys(words)[1], true],
    ]);
  });
});

describe('shadowing', () => {
  it('only uses sentences of practiced topics', () => {
    expect(pickShadowingSentences('all', {}, 6)).toEqual([]);
    const s = answer(createDefaultState(), true);
    const picked = pickShadowingSentences('all', s.progress, 6);
    expect(picked.length).toBeGreaterThan(0);
    expect(picked.every((x) => GRAMMAR_POINTS[0].examples.includes(x))).toBe(true);
  });
});

describe('reading against the clock', () => {
  it('keeps the last five times and survives the sync of two devices', () => {
    let times = addReadTime(undefined, 90);
    for (const sec of [80, 70, 60, 50, 40]) {
      wait(1);
      times = addReadTime(times, sec);
    }
    expect(times.map((t) => t.sec)).toEqual([80, 70, 60, 50, 40]);
    expect(mergeReadTimes(times, times.slice(2)).readTimes).toEqual(times);
    expect(mergeReadTimes(undefined, undefined)).toEqual({});
    expect(perMinute(120, 60)).toBe(120);

    const text = { bestScore: 3, total: 3, passed: true, completedAt: '2027-01-01T10:00:00.000Z' };
    const local = { ...createDefaultState(), readingProgress: { a: { ...text, readTimes: times.slice(0, 1) } } };
    const merged = mergeUserStateWithRemote(local, { readingProgress: { a: { ...text, readTimes: times } } });
    expect(merged.readingProgress?.a.readTimes).toEqual(times);
    expect(mergeUserStateWithRemote(merged, { readingProgress: { a: text } }).readingProgress).toEqual(merged.readingProgress);
  });
});
