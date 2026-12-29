import { doc, onSnapshot, setDoc, Unsubscribe } from 'firebase/firestore';
import { db } from '../firebase';
import {
  GrammarProgress,
  HistoryDayStats,
  JlptLevel,
  ReadingPassageProgress,
  UserState,
  VocabProgress,
} from '../types/grammar';

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'offline';

let cloudTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPayload: { uid: string; state: UserState } | null = null;
/** Nothing is written before the first cloud state arrived: an empty new device would overwrite it. */
let readyUid: string | null = null;
/** Content last seen on the server; pushing it again would only echo back through the listener. */
let lastRemoteContent: { uid: string; key: string } | null = null;

function stableStringify(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
    const rec = v as Record<string, unknown>;
    return Object.fromEntries(Object.keys(rec).sort().map((k) => [k, rec[k]]));
  }) ?? '';
}

/** Compares learning content only: ignores `updatedAt`, key order and the order of set-like lists. */
export function cloudContentKey(payload: Partial<UserState>): string {
  const { updatedAt: _updatedAt, ...content } = payload;
  const sorted = (list?: string[]) => (Array.isArray(list) ? [...list].sort() : []);
  return stableStringify({
    ...content,
    completedStaticIds: sorted(payload.completedStaticIds),
    seenIntroIds: sorted(payload.seenIntroIds),
    passedChecks: sorted(payload.passedChecks),
    history: trimHistory(payload.history ?? {}),
  });
}

function trimHistory(
  history: Record<string, HistoryDayStats>,
  maxDays = 30,
): Record<string, HistoryDayStats> {
  const keys = Object.keys(history).sort();
  if (keys.length <= maxDays) return history;
  const trimmed: Record<string, HistoryDayStats> = {};
  for (const k of keys.slice(-maxDays)) {
    trimmed[k] = history[k];
  }
  return trimmed;
}

export function buildBunpouCloudPayload(state: UserState) {
  return {
    version: state.version,
    progress: state.progress ?? {},
    vocabKnowledge: state.vocabKnowledge ?? {},
    completedStaticIds: state.completedStaticIds ?? [],
    recentExerciseIds: (state.recentExerciseIds ?? []).slice(-40),
    seenIntroIds: state.seenIntroIds ?? [],
    streakDays: state.streakDays ?? 0,
    lastActiveDate: state.lastActiveDate ?? null,
    todayStats: state.todayStats,
    history: trimHistory(state.history ?? {}),
    totalAnswered: state.totalAnswered ?? 0,
    totalCorrect: state.totalCorrect ?? 0,
    passedChecks: state.passedChecks ?? [],
    readingProgress: state.readingProgress ?? {},
    settings: state.settings,
    updatedAt: state.updatedAt ?? new Date().toISOString(),
  };
}

/** The streak belongs to its last active day, so an expired one must not survive the merge. */
function mergeStreak(
  local: UserState,
  remote: Partial<UserState>,
): Pick<UserState, 'streakDays' | 'lastActiveDate'> {
  const l = { streakDays: local.streakDays ?? 0, lastActiveDate: local.lastActiveDate ?? null };
  const r = { streakDays: remote.streakDays ?? 0, lastActiveDate: remote.lastActiveDate ?? null };
  const lDate = l.lastActiveDate ?? '';
  const rDate = r.lastActiveDate ?? '';
  if (rDate === lDate) return { ...l, streakDays: Math.max(l.streakDays, r.streakDays) };
  const [older, newer] = rDate > lDate ? [l, r] : [r, l];
  // Practised yesterday on one device and today on the other: the streak goes on.
  const isNextDay = Date.parse(newer.lastActiveDate ?? '') - Date.parse(older.lastActiveDate ?? '') === 86_400_000;
  return isNextDay
    ? { ...newer, streakDays: Math.max(newer.streakDays, older.streakDays + 1) }
    : newer;
}

/** Returns the same `local` reference when the remote state adds nothing new. */
export function mergeUserStateWithRemote(
  local: UserState,
  remote: Partial<UserState>,
): UserState {
  const mergedProgress: Record<string, GrammarProgress> = { ...local.progress };
  if (remote.progress && typeof remote.progress === 'object') {
    for (const [id, r] of Object.entries(remote.progress)) {
      const l = mergedProgress[id];
      if (!l) {
        mergedProgress[id] = r;
        continue;
      }
      const lTime = l.lastPracticedAt ?? '';
      const rTime = r.lastPracticedAt ?? '';
      const lTotal = (l.correctCount ?? 0) + (l.wrongCount ?? 0);
      const rTotal = (r.correctCount ?? 0) + (r.wrongCount ?? 0);
      if (rTime > lTime || (rTime === lTime && rTotal > lTotal)) {
        mergedProgress[id] = r;
      }
    }
  }

  const mergedVocab: Record<string, VocabProgress> = { ...local.vocabKnowledge };
  if (remote.vocabKnowledge && typeof remote.vocabKnowledge === 'object') {
    for (const [id, r] of Object.entries(remote.vocabKnowledge)) {
      const l = mergedVocab[id];
      if (!l) {
        mergedVocab[id] = r;
        continue;
      }
      const lTime = l.lastSeenAt ?? '';
      const rTime = r.lastSeenAt ?? '';
      if (rTime !== lTime) {
        // The later action wins, so a word marked as unknown again stays unknown.
        mergedVocab[id] = rTime > lTime ? r : l;
        continue;
      }
      mergedVocab[id] = {
        exposures: Math.max(l.exposures ?? 0, r.exposures ?? 0),
        lookups: Math.max(l.lookups ?? 0, r.lookups ?? 0),
        known: Boolean(l.known || r.known),
        lastSeenAt: l.lastSeenAt,
      };
    }
  }

  const mergedHistory: Record<string, HistoryDayStats> = { ...(local.history ?? {}) };
  if (remote.history && typeof remote.history === 'object') {
    for (const [date, r] of Object.entries(remote.history)) {
      const l = mergedHistory[date];
      mergedHistory[date] = {
        answered: Math.max(l?.answered ?? 0, r?.answered ?? 0),
        correct: Math.max(l?.correct ?? 0, r?.correct ?? 0),
      };
    }
  }

  const mergedReading: Record<string, ReadingPassageProgress> = {
    ...(local.readingProgress ?? {}),
  };
  if (remote.readingProgress && typeof remote.readingProgress === 'object') {
    for (const [id, r] of Object.entries(remote.readingProgress)) {
      const l = mergedReading[id];
      if (!l || (r.bestScore ?? 0) > (l.bestScore ?? 0)) {
        mergedReading[id] = {
          bestScore: Math.max(l?.bestScore ?? 0, r.bestScore ?? 0),
          total: Math.max(l?.total ?? 0, r.total ?? 0),
          passed: Boolean(l?.passed || r.passed),
          completedAt:
            (r.completedAt ?? '') > (l?.completedAt ?? '')
              ? r.completedAt
              : l?.completedAt ?? r.completedAt,
        };
      } else {
        mergedReading[id] = {
          ...l,
          passed: Boolean(l.passed || r.passed),
        };
      }
    }
  }

  const sameToday = remote.todayStats?.date === local.todayStats.date;
  const mergedToday = sameToday
    ? {
        date: local.todayStats.date,
        answered: Math.max(local.todayStats.answered, remote.todayStats?.answered ?? 0),
        correct: Math.max(local.todayStats.correct, remote.todayStats?.correct ?? 0),
      }
    : remote.todayStats && remote.todayStats.date > local.todayStats.date
      ? remote.todayStats
      : local.todayStats;

  const completedSet = new Set<string>([
    ...(local.completedStaticIds ?? []),
    ...(Array.isArray(remote.completedStaticIds) ? remote.completedStaticIds : []),
  ]);

  const seenSet = new Set<string>([
    ...(local.seenIntroIds ?? []),
    ...(Array.isArray(remote.seenIntroIds) ? remote.seenIntroIds : []),
  ]);

  const passedSet = new Set<JlptLevel>([
    ...(local.passedChecks ?? []),
    ...(Array.isArray(remote.passedChecks)
      ? remote.passedChecks.filter((l): l is JlptLevel => l === 'N5' || l === 'N4')
      : []),
  ]);

  const localUpdated = local.updatedAt ?? '';
  const remoteUpdated = typeof remote.updatedAt === 'string' ? remote.updatedAt : '';
  const remoteIsNewer = remoteUpdated > localUpdated;

  const merged: UserState = {
    ...local,
    progress: mergedProgress,
    vocabKnowledge: mergedVocab,
    completedStaticIds: Array.from(completedSet),
    recentExerciseIds:
      remoteIsNewer && Array.isArray(remote.recentExerciseIds)
        ? remote.recentExerciseIds
        : local.recentExerciseIds,
    seenIntroIds: Array.from(seenSet),
    ...mergeStreak(local, remote),
    todayStats: mergedToday,
    history: trimHistory(mergedHistory),
    totalAnswered: Math.max(local.totalAnswered ?? 0, remote.totalAnswered ?? 0),
    totalCorrect: Math.max(local.totalCorrect ?? 0, remote.totalCorrect ?? 0),
    passedChecks: Array.from(passedSet),
    readingProgress: mergedReading,
    settings:
      remoteUpdated >= localUpdated && remote.settings
        ? { ...local.settings, ...remote.settings }
        : local.settings,
    updatedAt: remoteIsNewer ? remoteUpdated : local.updatedAt,
  };
  return stableStringify(merged) === stableStringify(local) ? local : merged;
}

export function subscribeCloudState(
  uid: string,
  onRemote: (remote: Partial<UserState>) => void,
  onStatus?: (status: CloudSyncStatus) => void,
  onReady?: () => void,
): Unsubscribe {
  readyUid = null;
  const ref = doc(db, 'users', uid, 'apps', 'bunpou-trainer');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists() && snap.metadata.fromCache) {
        onStatus?.('offline');
        return;
      }
      if (!snap.metadata.hasPendingWrites) onStatus?.('synced');
      if (snap.exists()) {
        const remote = snap.data() as Partial<UserState>;
        lastRemoteContent = { uid, key: cloudContentKey(remote) };
        onRemote(remote);
      }
      if (readyUid !== uid) {
        readyUid = uid;
        onReady?.();
        if (pendingPayload?.uid === uid) scheduleCloudStatePush(uid, pendingPayload.state, onStatus);
      }
    },
    (err) => {
      console.warn('Cloud sync listener paused/offline:', err);
      onStatus?.('offline');
    },
  );
}

async function pushNow(
  uid: string,
  state: UserState,
  onStatus?: (status: CloudSyncStatus) => void,
): Promise<void> {
  try {
    onStatus?.('syncing');
    await setDoc(
      doc(db, 'users', uid, 'apps', 'bunpou-trainer'),
      buildBunpouCloudPayload(state),
      { merge: true },
    );
    onStatus?.('synced');
  } catch (err) {
    console.warn('Cloud sync push deferred/offline:', err);
    onStatus?.('offline');
  }
}

export function scheduleCloudStatePush(
  uid: string | null,
  state: UserState,
  onStatus?: (status: CloudSyncStatus) => void,
): void {
  if (!uid) {
    onStatus?.('local');
    return;
  }
  if (cloudTimer) clearTimeout(cloudTimer);
  cloudTimer = null;
  if (
    lastRemoteContent?.uid === uid &&
    lastRemoteContent.key === cloudContentKey(buildBunpouCloudPayload(state))
  ) {
    // Only reset the status of a push that was just cancelled, never of one still in flight.
    if (pendingPayload) onStatus?.('synced');
    pendingPayload = null;
    return;
  }
  pendingPayload = { uid, state };
  onStatus?.('syncing');
  if (readyUid !== uid) return;
  cloudTimer = setTimeout(() => {
    const job = pendingPayload;
    pendingPayload = null;
    cloudTimer = null;
    if (job) {
      void pushNow(job.uid, job.state, onStatus);
    }
  }, 900);
}

export function flushCloudStatePush(
  uid: string | null,
  state: UserState,
  onStatus?: (status: CloudSyncStatus) => void,
): void {
  if (!uid || readyUid !== uid) return;
  if (cloudTimer) {
    clearTimeout(cloudTimer);
    cloudTimer = null;
  }
  pendingPayload = null;
  void pushNow(uid, state, onStatus);
}

/** Replaces the cloud copy completely; a merging write would bring the deleted progress back. */
export async function overwriteCloudState(
  uid: string,
  state: UserState,
  onStatus?: (status: CloudSyncStatus) => void,
): Promise<void> {
  try {
    onStatus?.('syncing');
    await setDoc(doc(db, 'users', uid, 'apps', 'bunpou-trainer'), buildBunpouCloudPayload(state));
    onStatus?.('synced');
  } catch (err) {
    console.warn('Cloud reset deferred/offline:', err);
    onStatus?.('offline');
  }
}
