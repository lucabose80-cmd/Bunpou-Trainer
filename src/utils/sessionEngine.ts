import { EXERCISES, GRAMMAR_POINTS } from '../data';
import {
  Exercise,
  ExerciseType,
  GrammarProgress,
  SessionConfig,
  UserState,
} from '../types/grammar';
import { getTodayKey, getYesterdayKey } from './storage';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const INTERVAL_HOURS_BY_MASTERY = [4, 12, 24, 72, 168, 336];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getGrammarProgress(
  progressMap: Record<string, GrammarProgress>,
  grammarId: string,
): GrammarProgress {
  return (
    progressMap[grammarId] ?? {
      mastery: 0,
      correctCount: 0,
      wrongCount: 0,
      streak: 0,
      lastPracticedAt: null,
      nextDueAt: null,
    }
  );
}

export function isGrammarDue(p: GrammarProgress, now = Date.now()): boolean {
  if (!p.nextDueAt) return false;
  return new Date(p.nextDueAt).getTime() <= now;
}

export function isGrammarWeak(p: GrammarProgress): boolean {
  return p.wrongCount > 0 && p.mastery <= 2;
}

/**
 * Arranges selected exercises so consecutive items use different exercise types whenever possible.
 */
function arrangeAntiRepetition(items: Exercise[]): Exercise[] {
  const remaining = [...items];
  const ordered: Exercise[] = [];

  while (remaining.length > 0) {
    const prevType: ExerciseType | null =
      ordered.length > 0 ? ordered[ordered.length - 1].type : null;

    let pickIndex = remaining.findIndex((ex) => ex.type !== prevType);
    if (pickIndex === -1) pickIndex = 0;

    ordered.push(remaining.splice(pickIndex, 1)[0]);
  }

  return ordered;
}

export function buildSession(
  config: SessionConfig,
  progressMap: Record<string, GrammarProgress>,
  recentExerciseIds: string[] = [],
  allGrammar = GRAMMAR_POINTS,
  allExercises = EXERCISES,
): Exercise[] {
  const targetCount = config.count ?? (config.mode === 'quick5' ? 5 : 8);
  const recentSet = new Set(recentExerciseIds.slice(-18));
  const now = Date.now();

  const matchingGrammar = allGrammar.filter((gp) => {
    if (config.topicId) return gp.id === config.topicId;
    if (config.categoryId && gp.category !== config.categoryId) return false;
    if (config.levelFilter !== 'all' && gp.level !== config.levelFilter) return false;
    return true;
  });

  if (matchingGrammar.length === 0) return [];

  const exercisesByGrammar = new Map<string, Exercise[]>();
  for (const ex of allExercises) {
    if (!exercisesByGrammar.has(ex.grammarId)) {
      exercisesByGrammar.set(ex.grammarId, []);
    }
    exercisesByGrammar.get(ex.grammarId)!.push(ex);
  }

  const pickExerciseForGrammar = (
    grammarId: string,
    usedExerciseIds: Set<string>,
    avoidType: ExerciseType | null,
  ): Exercise | null => {
    const pool = (exercisesByGrammar.get(grammarId) ?? []).filter(
      (ex) => !usedExerciseIds.has(ex.id),
    );
    if (pool.length === 0) return null;

    const freshPool = pool.filter((ex) => !recentSet.has(ex.id));
    const basePool = freshPool.length > 0 ? freshPool : pool;
    const diffTypePool = avoidType ? basePool.filter((ex) => ex.type !== avoidType) : basePool;
    const finalPool = diffTypePool.length > 0 ? diffTypePool : basePool;

    return shuffle(finalPool)[0];
  };

  // Topic mode: return up to 4 varied exercises for that single topic
  if (config.mode === 'topic' && config.topicId) {
    const topicExercises = shuffle(exercisesByGrammar.get(config.topicId) ?? []);
    return arrangeAntiRepetition(topicExercises.slice(0, Math.min(targetCount, topicExercises.length)));
  }

  // Score grammar points based on mode
  const weakOrDue = shuffle(
    matchingGrammar.filter((gp) => {
      const p = getGrammarProgress(progressMap, gp.id);
      return isGrammarWeak(p) || isGrammarDue(p, now);
    }),
  );
  const fresh = shuffle(
    matchingGrammar.filter((gp) => {
      const p = getGrammarProgress(progressMap, gp.id);
      return p.correctCount === 0 && p.wrongCount === 0;
    }),
  );
  const masteredOrSeen = shuffle(
    matchingGrammar.filter((gp) => {
      const p = getGrammarProgress(progressMap, gp.id);
      return !isGrammarWeak(p) && !isGrammarDue(p, now) && (p.correctCount > 0 || p.wrongCount > 0);
    }),
  );

  let priorityQueue: typeof matchingGrammar;
  if (config.mode === 'weak') {
    priorityQueue = [...weakOrDue, ...fresh, ...masteredOrSeen];
  } else {
    // Daily / quick5 / category: blend weak/due + fresh + review
    priorityQueue = [...weakOrDue, ...fresh, ...masteredOrSeen];
  }

  const chosen: Exercise[] = [];
  const usedIds = new Set<string>();
  const usedGrammar = new Set<string>();

  // Pass 1: one exercise per distinct grammar point
  for (const gp of priorityQueue) {
    if (chosen.length >= targetCount) break;
    const prevType = chosen.length > 0 ? chosen[chosen.length - 1].type : null;
    const ex = pickExerciseForGrammar(gp.id, usedIds, prevType);
    if (ex) {
      chosen.push(ex);
      usedIds.add(ex.id);
      usedGrammar.add(gp.id);
    }
  }

  // Pass 2: if still short (e.g. small category), allow a second exercise from same grammar points
  if (chosen.length < targetCount) {
    for (const gp of shuffle(priorityQueue)) {
      if (chosen.length >= targetCount) break;
      const prevType = chosen.length > 0 ? chosen[chosen.length - 1].type : null;
      const ex = pickExerciseForGrammar(gp.id, usedIds, prevType);
      if (ex) {
        chosen.push(ex);
        usedIds.add(ex.id);
      }
    }
  }

  return arrangeAntiRepetition(chosen);
}

export function recordExerciseResult(
  state: UserState,
  grammarId: string,
  exerciseId: string,
  isCorrect: boolean,
): UserState {
  const prev = getGrammarProgress(state.progress, grammarId);
  const now = Date.now();
  const nextMastery = isCorrect
    ? Math.min(5, prev.mastery + 1)
    : Math.max(0, prev.mastery - 1);

  const intervalHours = isCorrect
    ? INTERVAL_HOURS_BY_MASTERY[nextMastery] ?? 168
    : 2;

  const updatedProgress: GrammarProgress = {
    mastery: nextMastery,
    correctCount: prev.correctCount + (isCorrect ? 1 : 0),
    wrongCount: prev.wrongCount + (isCorrect ? 0 : 1),
    streak: isCorrect ? prev.streak + 1 : 0,
    lastPracticedAt: new Date(now).toISOString(),
    nextDueAt: new Date(now + intervalHours * HOUR_MS).toISOString(),
  };

  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const todayStats =
    state.todayStats.date === today
      ? {
          date: today,
          answered: state.todayStats.answered + 1,
          correct: state.todayStats.correct + (isCorrect ? 1 : 0),
        }
      : {
          date: today,
          answered: 1,
          correct: isCorrect ? 1 : 0,
        };

  let streakDays = state.streakDays;
  if (state.lastActiveDate !== today) {
    streakDays = state.lastActiveDate === yesterday ? streakDays + 1 : 1;
  }

  const recentExerciseIds = [
    ...state.recentExerciseIds.filter((id) => id !== exerciseId),
    exerciseId,
  ].slice(-30);

  return {
    ...state,
    progress: {
      ...state.progress,
      [grammarId]: updatedProgress,
    },
    recentExerciseIds,
    streakDays,
    lastActiveDate: today,
    todayStats,
    totalAnswered: state.totalAnswered + 1,
    totalCorrect: state.totalCorrect + (isCorrect ? 1 : 0),
  };
}

export function getDueCount(
  progressMap: Record<string, GrammarProgress>,
  levelFilter: 'all' | 'N5' | 'N4',
): number {
  const now = Date.now();
  return GRAMMAR_POINTS.filter((gp) => {
    if (levelFilter !== 'all' && gp.level !== levelFilter) return false;
    const p = progressMap[gp.id];
    if (!p) return false;
    return isGrammarWeak(p) || (p.nextDueAt !== null && new Date(p.nextDueAt).getTime() <= now + 0 * DAY_MS);
  }).length;
}
