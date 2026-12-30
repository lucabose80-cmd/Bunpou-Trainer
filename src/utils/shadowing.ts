import { GRAMMAR_POINTS } from '../data';
import type { GrammarExample, GrammarProgress, JlptLevel } from '../types/grammar';

/** Longer sentences cannot be repeated in one breath. */
const MAX_LENGTH = 24;

/** Example sentences of topics that were already practiced, in random order. */
export function pickShadowingSentences(
  level: 'all' | JlptLevel,
  progress: Record<string, GrammarProgress>,
  count: number,
  rng: () => number = Math.random,
): GrammarExample[] {
  return GRAMMAR_POINTS.filter((g) => (level === 'all' || g.level === level) && (progress[g.id]?.mastery ?? 0) >= 1)
    .flatMap((g) => g.examples)
    .filter((e) => e.jp.replace(/\[[^\]]*\]/g, '').length <= MAX_LENGTH && !/[/→＿_]/.test(e.jp))
    .map((sentence) => ({ sentence, order: rng() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, count)
    .map(({ sentence }) => sentence);
}
