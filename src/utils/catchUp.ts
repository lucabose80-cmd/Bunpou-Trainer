import { buildVocabQuiz, VocabRow } from '../components/VocabView';
import { GRAMMAR_POINTS } from '../data';
import { FULL_VOCAB_LIST, VocabListItem } from '../data/vocabBank';
import { Exercise, GrammarPoint, UserState } from '../types/grammar';
import type { DailyExtra } from './dailyExtras';
import type { LearningPause } from './learningPause';
import { buildSession, compareReviewAge, getGrammarProgress, recordExerciseResult } from './sessionEngine';
import { getTodayKey } from './storage';
import { getVocabProgress, isVocabKnown } from './vocabKnowledge';

const ROUND_SIZE = 10;
const VOCAB_PER_ROUND = 4;
/** From this mastery on a topic is asked with free writing, so it counted as known. */
const KNOWN_MASTERY = 3;
const DONT_KNOW = 'Weiß ich nicht mehr';

type LearnedState = Pick<UserState, 'progress' | 'vocabKnowledge' | 'completedStaticIds'>;

export interface CatchUpPending {
  grammar: GrammarPoint[];
  vocab: VocabListItem[];
}

/** Known topics and words not asked since the return, the ones not practiced for longest first. */
export function getCatchUpPending(
  { progress, vocabKnowledge }: Pick<LearnedState, 'progress' | 'vocabKnowledge'>,
  pause: LearningPause | null,
): CatchUpPending {
  if (!pause) return { grammar: [], vocab: [] };
  const beforeReturn = (iso: string | null) => !iso || getTodayKey(new Date(iso)) < pause.returnDay;
  const seenAt = (item: VocabListItem) => getVocabProgress(vocabKnowledge, item.jp).lastSeenAt ?? '';
  return {
    grammar: GRAMMAR_POINTS.filter(
      ({ id }) => (progress[id]?.mastery ?? 0) >= KNOWN_MASTERY && beforeReturn(progress[id].lastPracticedAt),
    ).sort((a, b) => compareReviewAge(progress[a.id], progress[b.id])),
    vocab: FULL_VOCAB_LIST.filter(
      (item) => isVocabKnown(vocabKnowledge, item.jp) && beforeReturn(seenAt(item)),
    ).sort((a, b) => seenAt(a).localeCompare(seenAt(b))),
  };
}

export function describeCatchUpPending({ grammar, vocab }: CatchUpPending): string {
  return [
    grammar.length > 0 ? `${grammar.length} Grammatik-${grammar.length === 1 ? 'Thema' : 'Themen'}` : '',
    vocab.length > 0 ? `${vocab.length} ${vocab.length === 1 ? 'Wort' : 'Wörter'}` : '',
  ]
    .filter(Boolean)
    .join(' und ');
}

/** One question per topic and word; if one kind runs short, the other fills the round. */
export function buildCatchUpRound(
  state: LearnedState,
  pause: LearningPause | null,
): { exercises: Exercise[]; extras: DailyExtra[] } {
  const pending = getCatchUpPending(state, pause);
  const vocabCount = Math.min(
    pending.vocab.length,
    Math.max(VOCAB_PER_ROUND, ROUND_SIZE - pending.grammar.length),
  );
  const exercises = pending.grammar.slice(0, ROUND_SIZE - vocabCount).flatMap((gp) =>
    buildSession(
      { mode: 'topic', levelFilter: 'all', topicId: gp.id, count: 1 },
      state.progress,
      [],
      state.completedStaticIds,
    ),
  );
  return { exercises, extras: buildVocabPages(state, pending.vocab.slice(0, vocabCount)) };
}

function buildVocabPages(
  { vocabKnowledge }: Pick<LearnedState, 'vocabKnowledge'>,
  asked: VocabListItem[],
): DailyExtra[] {
  const askedKeys = new Set(asked.map((item) => item.jp));
  // The quiz starts with words marked "learning"; all others only provide wrong answers.
  const rows = FULL_VOCAB_LIST.map((item): VocabRow => ({
    key: item.jp,
    ruby: item.ruby,
    de: item.de,
    level: item.level,
    status: askedKeys.has(item.jp) ? 'learning' : 'known',
    progress: getVocabProgress(vocabKnowledge, item.jp),
  }));
  const questions = buildVocabQuiz(rows, 'all', Math.floor(Math.random() * 10_000), asked.length)
    .map((q) => ({
      id: `vocab-${q.key}`,
      promptDe: 'Was bedeutet dieses Wort?',
      wordRuby: q.ruby,
      choices: [...q.choices, DONT_KNOW].map((value) => ({ value })),
      answer: q.de,
      speakText: q.ruby,
      vocabKey: q.key,
    }));
  const pages: DailyExtra[] = [];
  for (let i = 0; i < questions.length; i += VOCAB_PER_ROUND) {
    pages.push({
      id: `catchup-vocab-${i}`,
      kind: 'vocab',
      level: asked[i].level === 'N5' ? 'N5' : 'N4',
      titleRuby: 'Kennst du diese Wörter noch?',
      questions: questions.slice(i, i + VOCAB_PER_ROUND),
    });
  }
  return pages;
}

/** A topic that no longer sits falls back to learning and returns soon. */
export function recordCatchUpGrammar(
  state: UserState,
  grammarId: string,
  exerciseId: string,
  isCorrect: boolean,
): UserState {
  const next = recordExerciseResult(state, grammarId, exerciseId, isCorrect);
  if (isCorrect) return next;
  const entry = getGrammarProgress(next.progress, grammarId);
  const mastery = Math.min(entry.mastery, KNOWN_MASTERY - 1);
  return {
    ...next,
    progress: {
      ...next.progress,
      [grammarId]: {
        ...entry,
        mastery,
        // Otherwise practice on the same day would bring back the old level.
        dayStart: { day: getTodayKey(), stage: mastery, isNew: false },
      },
    },
  };
}
