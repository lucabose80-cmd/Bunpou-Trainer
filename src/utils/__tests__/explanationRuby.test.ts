import { describe, expect, it } from 'vitest';
import { EXERCISES, GRAMMAR_POINTS } from '../../data';
import { LISTENING_BANK } from '../../data/listeningBank';
import { READING_BANK } from '../../data/readingBank';
import { generateJapaneseListening, generateJapaneseReading } from '../practiceGenerators';
import { parseRuby } from '../rubyParser';
import { generateExerciseForGrammar } from '../sentenceGenerator';

/** Text segments that contain kanji without a reading, or a stray reading bracket. */
function unannotated(text: string): string[] {
  return parseRuby(text)
    .filter((s) => s.type === 'text')
    .map((s) => (s.type === 'text' ? s.value : ''))
    .filter((v) => /[\u4e00-\u9faf\u3400-\u4dbf々]|\[[\u3040-\u309f]+\]/.test(v));
}

function findProblems(texts: string[]): string[] {
  return Array.from(new Set(texts.filter((t) => unannotated(t).length > 0)));
}

describe('Furigana in explanations', () => {
  it('covers every grammar point', () => {
    const texts = GRAMMAR_POINTS.flatMap((g) => [
      g.pattern,
      g.titleDe,
      g.summaryDe,
      g.formation,
      g.tipDe,
      ...g.examples.map((e) => e.jp),
    ]);
    expect(findProblems(texts)).toEqual([]);
  });

  it('covers hints and explanations of all static exercises', () => {
    expect(findProblems(EXERCISES.flatMap((e) => [e.hint, e.explanationDe]))).toEqual([]);
  });

  it('covers hints and explanations of generated exercises', () => {
    const texts = GRAMMAR_POINTS.flatMap((g) =>
      (['cloze', 'translate', 'puzzle'] as const).flatMap((type) =>
        Array.from({ length: 30 }, () => generateExerciseForGrammar(g.id, type)).flatMap((e) =>
          e ? [e.hint, e.explanationDe] : [],
        ),
      ),
    );
    expect(findProblems(texts)).toEqual([]);
  });

  it('covers listening and reading explanations', () => {
    const seeds = Array.from({ length: 60 }, (_, i) => i);
    const passages = [
      ...READING_BANK,
      ...seeds.flatMap((s) => [generateJapaneseReading('N5', s), generateJapaneseReading('N4', s)]),
    ];
    const listening = [
      ...LISTENING_BANK,
      ...seeds.flatMap((s) => [generateJapaneseListening('N5', s), generateJapaneseListening('N4', s)]),
    ];
    const texts = [
      ...passages.flatMap((p) => p.questions.map((q) => q.explanationDe)),
      ...listening.map((l) => l.explanationDe),
    ];
    expect(findProblems(texts)).toEqual([]);
  });
});
