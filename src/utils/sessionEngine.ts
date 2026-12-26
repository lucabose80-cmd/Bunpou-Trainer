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

import { generateExerciseForGrammar } from './sentenceGenerator';

export function buildSession(
  config: SessionConfig,
  progressMap: Record<string, GrammarProgress>,
  recentExerciseIds: string[] = [],
  completedStaticIds: string[] = [],
  allGrammar = GRAMMAR_POINTS,
  allExercises = EXERCISES,
): Exercise[] {
  const targetCount = config.count ?? (config.mode === 'quick5' ? 5 : 8);
  const completedSet = new Set(completedStaticIds);
  const recentSet = new Set(recentExerciseIds.slice(-18));
  const now = Date.now();

  const matchingGrammar = allGrammar.filter((gp) => {
    if (config.topicId) return gp.id === config.topicId;
    if (config.categoryId && gp.category !== config.categoryId) return false;
    if (config.levelFilter !== 'all' && gp.level !== config.levelFilter) return false;
    return true;
  });

  if (matchingGrammar.length === 0) return [];

  // Endless mode: 100% freshly generated varied sentences across matching N5/N4 grammar
  if (config.mode === 'endless') {
    const generated: Exercise[] = [];
    const pool = shuffle(matchingGrammar);
    for (let i = 0; i < targetCount; i += 1) {
      const gp = pool[i % pool.length];
      const prevType = generated.length > 0 ? generated[generated.length - 1].type : undefined;
      const candidateTypes: ExerciseType[] = ['cloze', 'translate', 'puzzle'];
      const preferred = candidateTypes.find((t) => t !== prevType);
      const ex = generateExerciseForGrammar(gp.id, preferred);
      if (ex) generated.push(ex);
    }
    return arrangeAntiRepetition(generated);
  }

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
    preferGenerated: boolean,
  ): Exercise | null => {
    const p = getGrammarProgress(progressMap, grammarId);
    const isFresh = p.correctCount === 0 && p.wrongCount === 0;
    const mastery = p.mastery;

    const uncompletedStatic = (exercisesByGrammar.get(grammarId) ?? []).filter(
      (ex) => !usedExerciseIds.has(ex.id) && !completedSet.has(ex.id),
    );

    const shouldGenerate = !isFresh && (uncompletedStatic.length === 0 || preferGenerated);
    // 100% generator takeover once all curated static cards for this grammar point are completed
    if (shouldGenerate) {
      const preferredType: ExerciseType =
        mastery >= 3
          ? 'translate'
          : avoidType === 'cloze'
            ? 'translate'
            : 'cloze';
      const gen = generateExerciseForGrammar(grammarId, preferredType);
      if (gen) return gen;
    }

    const freshPool = uncompletedStatic.filter((ex) => !recentSet.has(ex.id));
    const basePool = freshPool.length > 0 ? freshPool : uncompletedStatic;
    if (basePool.length === 0) {
      return generateExerciseForGrammar(grammarId, mastery >= 3 ? 'translate' : 'cloze');
    }

    let difficultyPool = basePool;
    if (mastery >= 3) {
      const hard = basePool.filter((ex) => ex.type === 'translate' || ex.type === 'dialogue' || ex.type === 'fix');
      if (hard.length > 0) difficultyPool = hard;
    } else if (isFresh || mastery <= 1) {
      const gentle = basePool.filter((ex) => ex.type === 'cloze' || ex.type === 'puzzle');
      if (gentle.length > 0) difficultyPool = gentle;
    }

    const diffTypePool = avoidType ? difficultyPool.filter((ex) => ex.type !== avoidType) : difficultyPool;
    const finalPool = diffTypePool.length > 0 ? diffTypePool : difficultyPool;
    return shuffle(finalPool)[0];
  };

  // Topic mode: mix unseen static + generated (100% generated once topic static cards are done)
  if (config.mode === 'topic' && config.topicId) {
    const uncompleted = shuffle(
      (exercisesByGrammar.get(config.topicId) ?? []).filter((ex) => !completedSet.has(ex.id)),
    );
    const chosenTopic: Exercise[] = uncompleted.slice(0, targetCount);
    while (chosenTopic.length < targetCount) {
      const prevType = chosenTopic.length > 0 ? chosenTopic[chosenTopic.length - 1].type : undefined;
      const gen = generateExerciseForGrammar(
        config.topicId,
        prevType === 'cloze' ? 'translate' : 'cloze',
      );
      if (!gen) break;
      chosenTopic.push(gen);
    }
    return arrangeAntiRepetition(chosenTopic);
  }

  const weakOrDue = matchingGrammar
    .filter((gp) => {
      const p = getGrammarProgress(progressMap, gp.id);
      return isGrammarDue(p, now) || isGrammarWeak(p);
    })
    .sort((a, b) => {
      const pa = getGrammarProgress(progressMap, a.id);
      const pb = getGrammarProgress(progressMap, b.id);
      const aDue = isGrammarDue(pa, now) ? 0 : 1;
      const bDue = isGrammarDue(pb, now) ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      if (pa.mastery !== pb.mastery) return pa.mastery - pb.mastery;
      const ta = pa.nextDueAt ? new Date(pa.nextDueAt).getTime() : 0;
      const tb = pb.nextDueAt ? new Date(pb.nextDueAt).getTime() : 0;
      return ta - tb;
    });
  const fresh = matchingGrammar.filter((gp) => {
    const p = getGrammarProgress(progressMap, gp.id);
    return p.correctCount === 0 && p.wrongCount === 0;
  });
  const masteredOrSeen = matchingGrammar
    .filter((gp) => {
      const p = getGrammarProgress(progressMap, gp.id);
      return !isGrammarWeak(p) && !isGrammarDue(p, now) && (p.correctCount > 0 || p.wrongCount > 0);
    })
    .sort((a, b) => {
      const pa = getGrammarProgress(progressMap, a.id);
      const pb = getGrammarProgress(progressMap, b.id);
      const ta = pa.lastPracticedAt ? new Date(pa.lastPracticedAt).getTime() : 0;
      const tb = pb.lastPracticedAt ? new Date(pb.lastPracticedAt).getTime() : 0;
      if (ta !== tb) return ta - tb;
      return pa.mastery - pb.mastery;
    });

  const usedIds = new Set<string>();
  const pickFromBucket = (bucket: typeof matchingGrammar, limit: number, blendGenerated: boolean): Exercise[] => {
    const out: Exercise[] = [];
    for (let i = 0; i < bucket.length && out.length < limit; i += 1) {
      const gp = bucket[i];
      const prevType = out.length > 0 ? out[out.length - 1].type : null;
      const ex = pickExerciseForGrammar(gp.id, usedIds, prevType, blendGenerated && i % 3 === 1);
      if (ex) {
        out.push(ex);
        usedIds.add(ex.id);
      }
    }
    return out;
  };

  // Strict SRS-first ordering: due/weak -> fresh -> rest
  const dueChosen = pickFromBucket(weakOrDue, targetCount, true);
  const freshChosen = pickFromBucket(fresh, Math.max(0, targetCount - dueChosen.length), false);
  const restChosen = pickFromBucket(
    masteredOrSeen,
    Math.max(0, targetCount - dueChosen.length - freshChosen.length),
    true,
  );

  const combined = [
    ...arrangeAntiRepetition(dueChosen),
    ...arrangeAntiRepetition(freshChosen),
    ...arrangeAntiRepetition(restChosen),
  ];

  if (combined.length < targetCount) {
    const fallbackPool = [...weakOrDue, ...fresh, ...masteredOrSeen];
    for (const gp of shuffle(fallbackPool)) {
      if (combined.length >= targetCount) break;
      const prevType = combined.length > 0 ? combined[combined.length - 1].type : null;
      const ex = pickExerciseForGrammar(gp.id, usedIds, prevType, true);
      if (ex) {
        combined.push(ex);
        usedIds.add(ex.id);
      }
    }
  }

  return combined;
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

  const completedStaticIds =
    !exerciseId.startsWith('gen-') && !state.completedStaticIds.includes(exerciseId)
      ? [...state.completedStaticIds, exerciseId]
      : state.completedStaticIds;

  const prevHist = state.history?.[today] ?? { answered: 0, correct: 0 };
  const nextHistory = {
    ...(state.history ?? {}),
    [today]: {
      answered: prevHist.answered + 1,
      correct: prevHist.correct + (isCorrect ? 1 : 0),
    },
  };

  return {
    ...state,
    progress: {
      ...state.progress,
      [grammarId]: updatedProgress,
    },
    completedStaticIds,
    recentExerciseIds,
    streakDays,
    lastActiveDate: today,
    todayStats,
    history: nextHistory,
    totalAnswered: state.totalAnswered + 1,
    totalCorrect: state.totalCorrect + (isCorrect ? 1 : 0),
    updatedAt: new Date(now).toISOString(),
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
