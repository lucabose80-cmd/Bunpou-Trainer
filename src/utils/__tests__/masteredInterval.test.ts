import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GRAMMAR_POINTS } from '../../data';
import type { UserState } from '../../types/grammar';
import { recordExerciseResult } from '../sessionEngine';
import { createDefaultState } from '../storage';

const ID = GRAMMAR_POINTS[0].id;

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const DAY = 24 * 60 * 60 * 1000;
const gapDays = (s: UserState) => (Date.parse(s.progress[ID].nextDueAt!) - Date.now()) / DAY;
const answer = (s: UserState, ok: boolean) => recordExerciseResult(s, ID, 'gen-x', ok);
const goToDue = (s: UserState) => vi.setSystemTime(Date.parse(s.progress[ID].nextDueAt!));

/** Bis Stufe 5 immer bei Fälligkeit richtig beantwortet, frühestens am nächsten Tag. */
function reachTop(): UserState {
  vi.setSystemTime(new Date(2027, 0, 4, 12));
  let s = createDefaultState();
  for (let i = 0; i < 5; i += 1) {
    if (i > 0) vi.setSystemTime(Math.max(Date.now() + DAY, Date.parse(s.progress[ID].nextDueAt!)));
    s = answer(s, true);
  }
  expect(s.progress[ID].mastery).toBe(5);
  return s;
}

it('fragt Gekonntes auf Stufe 5 weiter ab, in wachsenden Abständen', () => {
  let s = reachTop();
  const gaps = [gapDays(s)];
  for (let i = 0; i < 4; i += 1) {
    goToDue(s);
    s = answer(s, true);
    gaps.push(gapDays(s));
  }
  expect(gaps).toEqual([14, 30, 60, 120, 120]);
});

it('beginnt nach einem Fehler wieder beim ersten Abstand', () => {
  let s = reachTop();
  goToDue(s);
  s = answer(s, true);
  goToDue(s);
  s = answer(s, false);
  expect(s.progress[ID].mastery).toBe(4);
  expect(gapDays(s)).toBeLessThan(1);
  vi.setSystemTime(Date.now() + DAY);
  s = answer(s, true);
  expect(gapDays(s)).toBe(14);
});

it('lässt den Abstand durch Üben vor der Fälligkeit weder wachsen noch schrumpfen', () => {
  let s = reachTop();
  goToDue(s);
  s = answer(s, true);
  const gap = gapDays(s);
  vi.setSystemTime(Date.now() + 5 * DAY);
  s = answer(answer(s, true), true);
  expect(gapDays(s)).toBe(gap);
});
