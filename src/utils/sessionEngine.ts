import { EXERCISES, GRAMMAR_POINTS } from '../data';
import {
  Exercise,
  ExerciseType,
  GrammarPoint,
  GrammarProgress,
  SessionConfig,
  UserState,
} from '../types/grammar';
import { getMasteredInterval } from './masteredInterval';
import { getDayStart, getNextStage } from './dailyStage';
import { getTodayKey, getYesterdayKey } from './storage';

const HOUR_MS = 60 * 60 * 1000;

const DAY_MS = 24 * HOUR_MS;

const INTERVAL_HOURS_BY_MASTERY = [4, 12, 24, 72, 168];
/** At mastery 5 the gap grows with every correct review; a mistake starts over at the first one. */
const MASTERED_INTERVAL_DAYS = [14, 30, 60, 120];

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

/**
 * Fällig ist, was jetzt oder noch am laufenden Lerntag (bis zur Reset-Zeit) dran ist.
 * Heute schon Geübtes kommt erst zur genauen Uhrzeit wieder, sonst käme nie etwas Neues.
 */
export function isGrammarDue(p: GrammarProgress, now = Date.now()): boolean {
  if (!p.nextDueAt) return false;
  const dueAt = new Date(p.nextDueAt);
  if (dueAt.getTime() <= now) return true;
  if (!p.lastPracticedAt) return false;
  const today = getTodayKey(new Date(now));
  return getTodayKey(dueAt) <= today && getTodayKey(new Date(p.lastPracticedAt)) < today;
}

export function isGrammarWeak(p: GrammarProgress): boolean {
  return p.wrongCount > 0 && p.mastery <= 2;
}

function toTime(iso: string | null): number {
  return iso ? new Date(iso).getTime() : 0;
}

/** Due topics first, the longest overdue one in front; then whatever was not practiced for longest. */
export function compareReviewAge(a: GrammarProgress, b: GrammarProgress, now = Date.now()): number {
  const aDue = isGrammarDue(a, now);
  if (aDue !== isGrammarDue(b, now)) return aDue ? -1 : 1;
  return (
    (aDue ? toTime(a.nextDueAt) - toTime(b.nextDueAt) : 0) ||
    toTime(a.lastPracticedAt) - toTime(b.lastPracticedAt) ||
    a.mastery - b.mastery
  );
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

import { FormId } from '../data/formLessons';
import { buildGeneratedExercise, GENERATOR_BANK, generateExerciseForGrammar, generateOwnSentenceExercise } from './sentenceGenerator';
import { formIntroId, formsOfExercise, formsOfSentence } from './verbForms';

const GENERATED_ROTATION: ExerciseType[] = ['cloze', 'puzzle', 'translate'];

/** Random generated exercise type that differs from the previous exercise. */
function nextGeneratedType(previous?: ExerciseType | null): ExerciseType {
  return shuffle(GENERATED_ROTATION.filter((t) => t !== previous))[0];
}

/** From this mastery on (of 5) a grammar point is asked with a sentence of one's own. */
export const OWN_SENTENCE_MASTERY = 4;

/** Turns up to a third of the tasks, all of well-known grammar points, into own sentences. */
function withOwnSentences(
  exercises: Exercise[],
  targetCount: number,
  progressMap: Record<string, GrammarProgress>,
  generateOwn: (grammarId: string) => Exercise | null,
): Exercise[] {
  let left = Math.floor(targetCount / 3);
  let previous = false;
  return exercises.map((ex) => {
    const isReady = getGrammarProgress(progressMap, ex.grammarId).mastery >= OWN_SENTENCE_MASTERY;
    const own = isReady && left > 0 && !previous ? generateOwn(ex.grammarId) : null;
    previous = !!own;
    if (own) left -= 1;
    return own ?? ex;
  });
}

const topicFormsCache = new Map<string, { core: FormId[]; all: FormId[][] }>();

/** Conjugations of all tasks of a topic; `core` are the ones it is really about, found in 4 of 10 tasks or more. */
function getTopicForms(grammarId: string): { core: FormId[]; all: FormId[][] } {
  let entry = topicFormsCache.get(grammarId);
  if (!entry) {
    const all = [
      ...EXERCISES.filter((ex) => ex.grammarId === grammarId),
      ...(GENERATOR_BANK[grammarId]?.sentences ?? []).map((s) => buildGeneratedExercise(grammarId, 'cloze', s, 0)),
    ].map(formsOfExercise);
    const core = [...new Set(all.flat())].filter(
      (form) => all.filter((forms) => forms.includes(form)).length >= all.length * 0.4,
    );
    entry = { core, all };
    topicFormsCache.set(grammarId, entry);
  }
  return entry;
}

/** Endless practice draws from at least so many topics; new ones fill up in teaching order. */
const MIN_ENDLESS_TOPICS = 5;

/**
 * `learnedForms`: conjugations whose lesson is done. Tasks with other ones are only picked if the topic is about
 * them; the session then shows the lesson first. Without it (level test) every task may come.
 */
export function buildSession(
  config: SessionConfig,
  progressMap: Record<string, GrammarProgress>,
  recentExerciseIds: string[] = [],
  completedStaticIds: string[] = [],
  learnedForms?: ReadonlySet<FormId>,
): Exercise[] {
  const targetCount = config.count ?? (config.mode === 'quick5' ? 5 : 8);
  const completedSet = new Set(completedStaticIds);
  const recentSet = new Set(recentExerciseIds.slice(-18));
  const now = Date.now();

  const matchingGrammar = GRAMMAR_POINTS.filter((gp) => {
    if (config.topicId) return gp.id === config.topicId;
    if (config.categoryId && gp.category !== config.categoryId) return false;
    if (config.levelFilter !== 'all' && gp.level !== config.levelFilter) return false;
    return true;
  });

  if (matchingGrammar.length === 0) return [];

  // Lessons shown earlier in this session count as well.
  const knownForms = new Set(learnedForms);
  const areFormsOpen = (grammarId: string): ((forms: FormId[]) => boolean) => {
    if (!learnedForms) return () => true;
    const { core, all } = getTopicForms(grammarId);
    const isOpen = (forms: FormId[]) => forms.every((f) => knownForms.has(f) || core.includes(f));
    return all.some(isOpen) ? isOpen : () => true;
  };
  const generate = (grammarId: string, type: ExerciseType) => {
    const isOpen = areFormsOpen(grammarId);
    return generateExerciseForGrammar(grammarId, type, Math.random, (sentence, written) =>
      isOpen(formsOfSentence(grammarId, sentence, written)),
    );
  };

  const generateOwn = (grammarId: string) => {
    const isOpen = areFormsOpen(grammarId);
    return generateOwnSentenceExercise(grammarId, Math.random, (sentence) =>
      isOpen(formsOfSentence(grammarId, sentence, sentence)),
    );
  };

  // Endless mode: 100% freshly generated varied sentences across the grammar learned so far
  if (config.mode === 'endless') {
    const generated: Exercise[] = [];
    const usedSentences = new Set<string>();
    const germanOf = (ex: Exercise) => ('promptDe' in ex ? ex.promptDe.replace(/^[^„]*/, '') : ex.id);
    const isStarted = (gp: GrammarPoint) => getGrammarProgress(progressMap, gp.id).lastPracticedAt !== null;
    const started = matchingGrammar.filter(isStarted);
    const fillUp = matchingGrammar
      .filter((gp) => !isStarted(gp))
      .slice(0, Math.max(0, MIN_ENDLESS_TOPICS - started.length));
    const pool = shuffle([...started, ...fillUp]);
    for (let i = 0; i < targetCount; i += 1) {
      const gp = pool[i % pool.length];
      const prevType = generated.length > 0 ? generated[generated.length - 1].type : undefined;
      let ex = generate(gp.id, nextGeneratedType(prevType));
      // With few topics a sentence could come up twice in one round.
      for (let tries = 0; ex && usedSentences.has(germanOf(ex)) && tries < 6; tries += 1) {
        ex = generate(gp.id, nextGeneratedType(prevType));
      }
      if (!ex) continue;
      generated.push(ex);
      usedSentences.add(germanOf(ex));
      for (const form of formsOfExercise(ex)) knownForms.add(form);
    }
    return arrangeAntiRepetition(generated);
  }

  const exercisesByGrammar = new Map<string, Exercise[]>();
  for (const ex of EXERCISES) {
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

    const isOpen = areFormsOpen(grammarId);
    const statics = (exercisesByGrammar.get(grammarId) ?? []).filter((ex) => isOpen(formsOfExercise(ex)));
    const uncompletedStatic = statics.filter(
      (ex) => !usedExerciseIds.has(ex.id) && !completedSet.has(ex.id),
    );

    // Fix and dialogue tasks only exist hand-written. Without repeats they would vanish for good once solved.
    if (config.mode === 'daily' && mastery >= 2 && Math.random() < 0.34) {
      const repeatable = statics.filter(
        (ex) =>
          (ex.type === 'fix' || ex.type === 'dialogue') &&
          ex.type !== avoidType &&
          completedSet.has(ex.id) &&
          !usedExerciseIds.has(ex.id) &&
          !recentSet.has(ex.id),
      );
      if (repeatable.length > 0) return shuffle(repeatable)[0];
    }

    const shouldGenerate = !isFresh && (uncompletedStatic.length === 0 || preferGenerated);
    // 100% generator takeover once all curated static cards for this grammar point are completed
    if (shouldGenerate) {
      const preferredType: ExerciseType =
        mastery >= 3
          ? 'translate'
          : nextGeneratedType(avoidType);
      const gen = generate(grammarId, preferredType);
      if (gen) return gen;
    }

    const freshPool = uncompletedStatic.filter((ex) => !recentSet.has(ex.id));
    const basePool = freshPool.length > 0 ? freshPool : uncompletedStatic;
    if (basePool.length === 0) {
      return generate(grammarId, mastery >= 3 ? 'translate' : 'cloze');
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
    const isOpen = areFormsOpen(config.topicId);
    const uncompleted = shuffle(
      (exercisesByGrammar.get(config.topicId) ?? [])
        .filter((ex) => isOpen(formsOfExercise(ex)))
        .filter((ex) => !completedSet.has(ex.id)),
    );
    const chosenTopic: Exercise[] = uncompleted.slice(0, targetCount);
    while (chosenTopic.length < targetCount) {
      const prevType = chosenTopic.length > 0 ? chosenTopic[chosenTopic.length - 1].type : undefined;
      const gen = generate(config.topicId, nextGeneratedType(prevType));
      if (!gen) break;
      chosenTopic.push(gen);
    }
    return withOwnSentences(arrangeAntiRepetition(chosenTopic), targetCount, progressMap, generateOwn);
  }

  const byAge = (a: GrammarPoint, b: GrammarPoint) =>
    compareReviewAge(getGrammarProgress(progressMap, a.id), getGrammarProgress(progressMap, b.id), now);
  // Practiced today and not due again counts as done: after leaving a session early,
  // the next one goes on with the other topics instead of repeating the same ones.
  const today = getTodayKey(new Date(now));
  const isDoneToday = (p: GrammarProgress) =>
    !isGrammarDue(p, now) && !!p.lastPracticedAt && getTodayKey(new Date(p.lastPracticedAt)) === today;

  const weakOrDue = matchingGrammar
    .filter((gp) => {
      const p = getGrammarProgress(progressMap, gp.id);
      if (config.mode !== 'weak' && isDoneToday(p)) return false;
      return isGrammarDue(p, now) || isGrammarWeak(p);
    })
    .sort(byAge);
  const fresh = matchingGrammar.filter((gp) => {
    const p = getGrammarProgress(progressMap, gp.id);
    return p.correctCount === 0 && p.wrongCount === 0;
  });
  const masteredOrSeen = matchingGrammar
    .filter((gp) => {
      if (weakOrDue.includes(gp)) return false;
      const p = getGrammarProgress(progressMap, gp.id);
      return p.correctCount > 0 || p.wrongCount > 0;
    })
    .sort(byAge);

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
        for (const form of formsOfExercise(ex)) knownForms.add(form);
      }
    }
    return out;
  };

  // Strict SRS-first ordering: due -> weak -> fresh -> rest
  const isDue = (gp: (typeof matchingGrammar)[number]) =>
    isGrammarDue(getGrammarProgress(progressMap, gp.id), now);
  const dueChosen = pickFromBucket(weakOrDue.filter(isDue), targetCount, true);
  const weakChosen = pickFromBucket(
    weakOrDue.filter((gp) => !isDue(gp)),
    Math.max(0, targetCount - dueChosen.length),
    true,
  );
  const reviewCount = dueChosen.length + weakChosen.length;
  const freshChosen = pickFromBucket(fresh, Math.max(0, targetCount - reviewCount), false);
  const restChosen = pickFromBucket(
    masteredOrSeen,
    Math.max(0, targetCount - reviewCount - freshChosen.length),
    true,
  );

  const combined = [
    // Reviews keep their order, oldest first; the picker already varies the exercise types.
    ...dueChosen,
    ...weakChosen,
    // New topics build on each other, so they stay in teaching order.
    ...freshChosen,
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

  return config.mode === 'level_check' ? combined : withOwnSentences(combined, targetCount, progressMap, generateOwn);
}

/** Counts one answer towards today, history, totals and the daily streak. */
export function recordPracticeAnswer(state: UserState, isCorrect: boolean): UserState {
  const today = getTodayKey();
  const correct = isCorrect ? 1 : 0;
  const prevToday =
    state.todayStats.date === today ? state.todayStats : { date: today, answered: 0, correct: 0 };
  const prevHist = state.history?.[today] ?? { answered: 0, correct: 0 };

  let streakDays = state.streakDays;
  if (state.lastActiveDate !== today) {
    streakDays = state.lastActiveDate === getYesterdayKey() ? streakDays + 1 : 1;
  }

  return {
    ...state,
    streakDays,
    lastActiveDate: today,
    todayStats: {
      date: today,
      answered: prevToday.answered + 1,
      correct: prevToday.correct + correct,
    },
    history: {
      ...(state.history ?? {}),
      [today]: { answered: prevHist.answered + 1, correct: prevHist.correct + correct },
    },
    totalAnswered: state.totalAnswered + 1,
    totalCorrect: state.totalCorrect + correct,
    updatedAt: new Date().toISOString(),
  };
}

function getCorrectIntervalMs(prev: GrammarProgress, mastery: number, now: number): number {
  if (mastery < 5) return INTERVAL_HOURS_BY_MASTERY[mastery] * HOUR_MS;
  const previousMs = prev.mastery >= 5 ? toTime(prev.nextDueAt) - toTime(prev.lastPracticedAt) : 0;
  return getMasteredInterval(MASTERED_INTERVAL_DAYS, previousMs / DAY_MS, isGrammarDue(prev, now)) * DAY_MS;
}

function nextGrammarProgress(prev: GrammarProgress, isCorrect: boolean): GrammarProgress {
  const now = Date.now();
  const dayStart = getDayStart(prev.dayStart, getTodayKey(new Date(now)), prev.mastery, prev.correctCount + prev.wrongCount === 0);
  const mastery = getNextStage(prev.mastery, dayStart, isCorrect);
  const intervalMs = isCorrect ? getCorrectIntervalMs(prev, mastery, now) : 2 * HOUR_MS;
  // More practice on the same day neither raises the level again nor moves the date.
  const keepsDue = isCorrect && mastery === prev.mastery && mastery < 5 && !isGrammarDue(prev, now) && prev.nextDueAt;
  return {
    mastery,
    correctCount: prev.correctCount + (isCorrect ? 1 : 0),
    wrongCount: prev.wrongCount + (isCorrect ? 0 : 1),
    streak: isCorrect ? prev.streak + 1 : 0,
    lastPracticedAt: new Date(now).toISOString(),
    nextDueAt: keepsDue || new Date(now + intervalMs).toISOString(),
    dayStart,
  };
}

/**
 * Turns the wrong answer that was just counted into a correct one, without counting it twice.
 * `before` is the grammar progress as it was before that answer, null if the answer did not count for it.
 */
export function overrideResultAsCorrect(
  state: UserState,
  grammarId: string,
  before: GrammarProgress | null,
): UserState {
  const day = state.todayStats.date;
  const hist = state.history?.[day];
  return {
    ...state,
    progress: before ? { ...state.progress, [grammarId]: nextGrammarProgress(before, true) } : state.progress,
    todayStats: { ...state.todayStats, correct: state.todayStats.correct + 1 },
    history: hist
      ? { ...state.history, [day]: { ...hist, correct: hist.correct + 1 } }
      : state.history,
    totalCorrect: state.totalCorrect + 1,
    updatedAt: new Date().toISOString(),
  };
}

export function recordExerciseResult(
  state: UserState,
  grammarId: string,
  exerciseId: string,
  isCorrect: boolean,
): UserState {
  const recentExerciseIds = [
    ...state.recentExerciseIds.filter((id) => id !== exerciseId),
    exerciseId,
  ].slice(-30);

  const completedStaticIds =
    !exerciseId.startsWith('gen-') && !state.completedStaticIds.includes(exerciseId)
      ? [...state.completedStaticIds, exerciseId]
      : state.completedStaticIds;

  return {
    ...recordPracticeAnswer(state, isCorrect),
    progress: {
      ...state.progress,
      [grammarId]: nextGrammarProgress(getGrammarProgress(state.progress, grammarId), isCorrect),
    },
    completedStaticIds,
    recentExerciseIds,
  };
}

/** Level and next date of a conjugation; the answer itself is counted by `recordPracticeAnswer`. */
export function recordFormAnswer(state: UserState, form: FormId, isCorrect: boolean): UserState {
  const id = formIntroId(form);
  return {
    ...state,
    progress: { ...state.progress, [id]: nextGrammarProgress(getGrammarProgress(state.progress, id), isCorrect) },
    updatedAt: new Date().toISOString(),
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
    return Boolean(p && isGrammarDue(p, now));
  }).length;
}

/** Everything the "Schwächen" session starts with: due or still shaky. */
export function getWeakCount(
  progressMap: Record<string, GrammarProgress>,
  levelFilter: 'all' | 'N5' | 'N4',
): number {
  const now = Date.now();
  return GRAMMAR_POINTS.filter((gp) => {
    if (levelFilter !== 'all' && gp.level !== levelFilter) return false;
    const p = progressMap[gp.id];
    return Boolean(p && (isGrammarDue(p, now) || isGrammarWeak(p)));
  }).length;
}
