import { GRAMMAR_POINTS } from '../data';
import { GrammarProgress, JlptLevel, VocabProgress } from '../types/grammar';
import { extractVocabKeysFromJapaneseText, isVocabKnown } from './vocabKnowledge';

export type TextFitTier = 'fit' | 'stretch' | 'hard';

export interface TextFitAssessment {
  tier: TextFitTier;
  labelDe: string;
  unknownCount: number;
  totalWords: number;
}

export function getRecommendedJlptLevel(
  grammarProgress: Record<string, GrammarProgress>,
): JlptLevel {
  const n5Practiced = GRAMMAR_POINTS.filter(
    (g) => g.level === 'N5' && (grammarProgress[g.id]?.mastery ?? 0) >= 1,
  ).length;
  return n5Practiced < 20 ? 'N5' : 'N4';
}

export function assessJapaneseTextFit(
  textRuby: string,
  itemLevel: JlptLevel,
  vocabKnowledge: Record<string, VocabProgress>,
  grammarProgress: Record<string, GrammarProgress>,
): TextFitAssessment {
  const keys = extractVocabKeysFromJapaneseText(textRuby);
  const unknownCount = keys.filter((k) => !isVocabKnown(vocabKnowledge, k)).length;
  const recommended = getRecommendedJlptLevel(grammarProgress);

  if (itemLevel === 'N4' && recommended === 'N5') {
    return {
      tier: 'hard',
      labelDe: 'Noch schwer · erst N5 üben',
      unknownCount,
      totalWords: keys.length,
    };
  }
  // Long texts may hold more new words than short ones before they get hard.
  if (unknownCount <= Math.max(3, keys.length * 0.15)) {
    return {
      tier: 'fit',
      labelDe: 'Passt gut',
      unknownCount,
      totalWords: keys.length,
    };
  }
  if (unknownCount <= Math.max(6, keys.length * 0.35)) {
    return {
      tier: 'stretch',
      labelDe: 'Leicht fordernd',
      unknownCount,
      totalWords: keys.length,
    };
  }
  return {
    tier: 'hard',
    labelDe: 'Noch schwer',
    unknownCount,
    totalWords: keys.length,
  };
}
