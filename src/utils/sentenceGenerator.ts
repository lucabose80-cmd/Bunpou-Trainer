import { GENERATOR_N4 } from '../data/generatorBankN4';
import { GENERATOR_N5 } from '../data/generatorBankN5';
import { GeneratorPoint, GeneratorSentence } from '../data/generatorBankTypes';
import { Exercise, ExerciseType } from '../types/grammar';
import { rubyToKana, stripRuby } from './rubyParser';
import { findVocabHints } from './vocabHints';

export const GENERATOR_BANK: Record<string, GeneratorPoint> = { ...GENERATOR_N5, ...GENERATOR_N4 };

const GENERATED_TYPES = ['cloze', 'translate', 'puzzle'] as const;
type GeneratedType = (typeof GENERATED_TYPES)[number];

export interface ParsedSentence {
  before: string;
  after: string;
  /** All correct answers for the gap, the model answer first. */
  answers: string[];
  tokens: string[];
  full: string;
}

export function parseGeneratorSentence(jp: string): ParsedSentence {
  const match = jp.match(/^(.*?)\{(.+?)\}(.*)$/);
  if (!match) throw new Error(`Generator sentence without gap: ${jp}`);
  const [, rawBefore, rawGap, rawAfter] = match;
  const answers = rawGap.split('|');
  const before = rawBefore.replace(/\//g, '');
  const after = rawAfter.replace(/\//g, '');
  return {
    before,
    after,
    answers,
    tokens: `${rawBefore}${answers[0]}${rawAfter}`.split('/'),
    full: `${before}${answers[0]}${after}`,
  };
}

function unique(items: string[]): string[] {
  return Array.from(new Set(items));
}

const toPlain = (ruby: string) => stripRuby(ruby).replace(/[。、\s]+/g, '');
const toKana = (ruby: string) => rubyToKana(ruby).replace(/[。、\s]+/g, '');

/** Adds spellings that are just as correct as the model sentence (ruby notation in, ruby out). */
function withFreeVariants(sentences: string[]): string[] {
  const rules: ((s: string) => string)[] = [
    (s) => s.replace(/^((?:今日|昨日|明日|今晩|来週|来年|先週|去年|日曜日|週末)\[[^\]]+\])は/, '$1'),
    (s) => s.replace(/^((?:今日|昨日|明日|今晩|来週|来年|先週|去年)\[[^\]]+\])(?![はもがにのでかま])/, '$1は'),
    (s) => s.replace(/へ(?=(?:行|来|帰)\[)/g, 'に'),
    (s) => s.replace(/に(?=(?:行|来|帰)\[)/g, (m, i: number) => (/\]$/.test(s.slice(0, i)) ? 'へ' : m)),
    (s) => s.replace(/じゃ(?=ない|あり)/g, 'では'),
  ];
  return rules.reduce((all, rule) => unique([...all, ...all.map(rule)]), sentences);
}

function fillExplanation(point: GeneratorPoint, sentence: GeneratorSentence, parsed: ParsedSentence) {
  return point.explanation
    .replace('{a}', parsed.answers[0].replace(/[。、]$/, ''))
    .replace('{b}', (sentence.base ?? '').replace(/ \(.*\)$/, ''))
    .replace('{s}', parsed.full)
    .replace(/。\.$/, '。');
}

/** Remaining sentence order per grammar point, so no sentence repeats before all had their turn. */
const remaining = new Map<string, number[]>();

function nextSentence(grammarId: string, point: GeneratorPoint, rng: () => number): GeneratorSentence {
  let bag = remaining.get(grammarId);
  if (!bag || bag.length === 0) {
    bag = point.sentences.map((_, i) => i);
    remaining.set(grammarId, bag);
  }
  const [index] = bag.splice(Math.floor(rng() * bag.length) % bag.length, 1);
  return point.sentences[index];
}

export function buildGeneratedExercise(
  grammarId: string,
  type: GeneratedType,
  sentence: GeneratorSentence,
  number: number,
): Exercise {
  const point = GENERATOR_BANK[grammarId];
  const parsed = parseGeneratorSentence(sentence.jp);
  const common = {
    id: `gen-${grammarId}-${type}-${number}`,
    grammarId,
    isGenerated: true,
    hint: point.hint,
    explanationDe: fillExplanation(point, sentence, parsed),
  };

  if (type === 'cloze') {
    return {
      ...common,
      type,
      promptDe: `„${sentence.de}“`,
      sentenceBefore: parsed.before,
      sentenceAfter: parsed.after,
      cue: sentence.base ? `${sentence.base} → ${point.cue}` : point.cue,
      acceptedAnswers: unique(parsed.answers.flatMap((a) => [toPlain(a), toKana(a)])),
      acceptedKana: unique(parsed.answers.map(toKana)),
      displayAnswer: parsed.answers[0],
    };
  }

  if (type === 'translate') {
    const variants = withFreeVariants(
      parsed.answers.map((a) => `${parsed.before}${a}${parsed.after}`),
    );
    return {
      ...common,
      type,
      promptDe: `Schreibe auf Japanisch${point.use ? ` (mit ${point.use})` : ''}: „${sentence.de}“`,
      vocabHints: findVocabHints(parsed.full),
      acceptedAnswers: unique(variants.map(toPlain)),
      acceptedKana: unique(variants.map(toKana)),
      displayAnswer: parsed.full,
    };
  }

  return {
    ...common,
    type,
    promptDe: `Baue den Satz: „${sentence.de}“`,
    tokens: parsed.tokens,
    distractor: sentence.distractor ?? point.distractor,
  };
}

/**
 * Creates a fresh exercise for a grammar point from the sentence bank.
 * Without a preferred type (or for one that cannot be generated) the type is random.
 */
export function generateExerciseForGrammar(
  grammarId: string,
  preferredType?: ExerciseType,
  rng: () => number = Math.random,
): Exercise | null {
  const point = GENERATOR_BANK[grammarId];
  if (!point) return null;
  const type =
    GENERATED_TYPES.find((t) => t === preferredType) ??
    GENERATED_TYPES[Math.floor(rng() * GENERATED_TYPES.length) % GENERATED_TYPES.length];
  return buildGeneratedExercise(
    grammarId,
    type,
    nextSentence(grammarId, point, rng),
    Math.floor(rng() * 1_000_000),
  );
}
