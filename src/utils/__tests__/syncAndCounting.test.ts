import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UserState } from '../../types/grammar';

const setDoc = vi.fn(async (..._args: unknown[]) => undefined);
let listener: ((snap: unknown) => void) | null = null;
vi.mock('../../firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => ({
  doc: (...path: unknown[]) => path,
  setDoc: (...args: unknown[]) => setDoc(...args),
  onSnapshot: (...args: unknown[]) => {
    listener = args.find((a) => typeof a === 'function') as typeof listener;
    return () => undefined;
  },
}));

const { buildBunpouCloudPayload, mergeUserStateWithRemote, scheduleCloudStatePush, subscribeCloudState } =
  await import('../cloudSync');
const { mergeRemoteKnownVocab, scheduleKnownVocabSync, subscribeKnownVocab } = await import('../knownVocabSync');
const { getDueCount, getGrammarProgress, getWeakCount, overrideResultAsCorrect, recordExerciseResult, recordPracticeAnswer } =
  await import('../sessionEngine');
const { createDefaultState, getTodayKey, getYesterdayKey } = await import('../storage');

const snapshot = (data: unknown) => ({
  exists: () => true,
  data: () => data,
  metadata: { hasPendingWrites: false },
});

function sampleState(patch: Partial<UserState> = {}): UserState {
  return {
    ...recordExerciseResult(createDefaultState(), 'n5-te-form', 'n5-te-form-c1', true),
    vocabKnowledge: {
      水: { exposures: 3, lookups: 0, known: true, lastSeenAt: '2026-01-01T00:00:00.000Z' },
      本: { exposures: 1, lookups: 0, known: false, lastSeenAt: '2026-01-01T00:00:00.000Z' },
    },
    ...patch,
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  setDoc.mockClear();
});
afterEach(() => vi.useRealTimers());

describe('sync does not wake itself up', () => {
  it('keeps the same reference when the remote copy adds nothing', () => {
    const local = sampleState();
    const echo = JSON.parse(JSON.stringify(buildBunpouCloudPayload(local))) as Partial<UserState>;
    expect(mergeUserStateWithRemote(local, echo)).toBe(local);

    const lists = { known: ['水'], learning: ['本'], updatedAt: '2026-02-02T00:00:00.000Z' };
    expect(mergeRemoteKnownVocab(local.vocabKnowledge, lists)).toBe(local.vocabKnowledge);
    expect(
      mergeRemoteKnownVocab(local.vocabKnowledge, { ...lists, known: ['水', '駅'] }),
    ).not.toBe(local.vocabKnowledge);
  });

  it('writes a change once and stays quiet when its own echo arrives', async () => {
    const vocab = sampleState().vocabKnowledge;
    subscribeKnownVocab('u1', () => undefined);
    scheduleKnownVocabSync('u1', vocab);
    await vi.advanceTimersByTimeAsync(1000);
    expect(setDoc).toHaveBeenCalledTimes(1);

    listener!(snapshot(setDoc.mock.calls[0][1]));
    scheduleKnownVocabSync('u1', { ...vocab });
    await vi.advanceTimersByTimeAsync(5000);
    expect(setDoc).toHaveBeenCalledTimes(1);
  });

  it('does not report "syncing" or push when the cloud already holds the state', async () => {
    const state = sampleState();
    subscribeCloudState('u1', () => undefined);
    listener!(snapshot(buildBunpouCloudPayload(state)));

    const onStatus = vi.fn();
    scheduleCloudStatePush('u1', { ...state }, onStatus);
    await vi.advanceTimersByTimeAsync(5000);
    expect(onStatus).not.toHaveBeenCalled();
    expect(setDoc).not.toHaveBeenCalled();

    scheduleCloudStatePush('u1', recordPracticeAnswer(state, true), onStatus);
    await vi.advanceTimersByTimeAsync(5000);
    expect(setDoc).toHaveBeenCalledTimes(1);
    expect(onStatus.mock.calls.map(([s]) => s)).toEqual(['syncing', 'syncing', 'synced']);
  });

  it('settles when two devices hold different copies', () => {
    const a = sampleState({ recentExerciseIds: ['x', 'y'], updatedAt: '2026-03-01T00:00:00.000Z' });
    const b = sampleState({ recentExerciseIds: ['y', 'z'], updatedAt: '2026-03-02T00:00:00.000Z' });
    const a2 = mergeUserStateWithRemote(a, b);
    const b2 = mergeUserStateWithRemote(b, a2);
    expect(mergeUserStateWithRemote(a2, b2)).toBe(a2);
    expect(a2.recentExerciseIds).toEqual(b2.recentExerciseIds);
  });
});

describe('new device', () => {
  it('writes nothing before the first cloud state arrived', async () => {
    const onReady = vi.fn();
    subscribeCloudState('u2', () => undefined, undefined, onReady);
    scheduleCloudStatePush('u2', createDefaultState());
    listener!({ ...snapshot(null), exists: () => false, metadata: { hasPendingWrites: false, fromCache: true } });
    await vi.advanceTimersByTimeAsync(5000);
    expect(setDoc).not.toHaveBeenCalled();
    expect(onReady).not.toHaveBeenCalled();

    listener!({ ...snapshot(null), exists: () => false });
    await vi.advanceTimersByTimeAsync(5000);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(setDoc).toHaveBeenCalledTimes(1);
  });
});

describe('merging', () => {
  it('continues the streak over two devices on consecutive days', () => {
    const today = sampleState({ streakDays: 1, lastActiveDate: '2026-03-11' });
    expect(mergeUserStateWithRemote(today, { streakDays: 7, lastActiveDate: '2026-03-10' }).streakDays).toBe(8);
  });

  it('does not resurrect an expired streak', () => {
    const local = sampleState({ streakDays: 1, lastActiveDate: '2026-03-10' });
    const merged = mergeUserStateWithRemote(local, { streakDays: 40, lastActiveDate: '2026-02-01' });
    expect(merged.streakDays).toBe(1);
    expect(
      mergeUserStateWithRemote(local, { streakDays: 5, lastActiveDate: '2026-03-11' }).streakDays,
    ).toBe(5);
  });

  it('keeps a word unknown when that was the later decision', () => {
    const local = sampleState();
    const merged = mergeUserStateWithRemote(local, {
      vocabKnowledge: { 水: { exposures: 0, lookups: 1, known: false, lastSeenAt: '2026-01-02T00:00:00.000Z' } },
    });
    expect(merged.vocabKnowledge['水'].known).toBe(false);
  });
});

describe('counting', () => {
  it('counts shaky topics as weak, but not as due', () => {
    vi.useRealTimers();
    const s = recordExerciseResult(createDefaultState(), 'n5-te-form', 'n5-te-form-c1', false);
    expect(getDueCount(s.progress, 'all')).toBe(0);
    expect(getWeakCount(s.progress, 'all')).toBe(1);
    expect(getWeakCount(s.progress, 'N4')).toBe(0);
  });

  it('raises the streak for practice answers and only once a day', () => {
    vi.useRealTimers();
    let s: UserState = { ...createDefaultState(), streakDays: 4, lastActiveDate: getYesterdayKey() };
    s = recordPracticeAnswer(s, false);
    expect(s.streakDays).toBe(5);
    expect(s.lastActiveDate).toBe(getTodayKey());
    s = recordExerciseResult(s, 'n5-te-form', 'n5-te-form-c1', true);
    expect(s.streakDays).toBe(5);
    expect(s.todayStats.answered).toBe(2);
  });

  it('counts an overridden answer once and as correct', () => {
    vi.useRealTimers();
    const start = createDefaultState();
    const before = getGrammarProgress(start.progress, 'n5-te-form');
    const wrong = recordExerciseResult(start, 'n5-te-form', 'n5-te-form-t1', false);
    const fixed = overrideResultAsCorrect(wrong, 'n5-te-form', before);
    expect(fixed.todayStats).toMatchObject({ answered: 1, correct: 1 });
    expect(fixed.totalAnswered).toBe(1);
    expect(fixed.totalCorrect).toBe(1);
    expect(fixed.progress['n5-te-form']).toMatchObject({ mastery: 1, correctCount: 1, wrongCount: 0 });
  });
});
