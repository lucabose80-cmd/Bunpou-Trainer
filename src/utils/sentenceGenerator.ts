import { GENERATOR_JLPT } from '../data/generatorBankJlpt';
import { GENERATOR_N4 } from '../data/generatorBankN4';
import { GENERATOR_N5 } from '../data/generatorBankN5';
import { GeneratorPoint, GeneratorSentence } from '../data/generatorBankTypes';
import { getGrammarById } from '../data';
import { FULL_VOCAB_LIST } from '../data/vocabBank';
import { Exercise, ExerciseType, VocabHint } from '../types/grammar';
import { withFreeVariants } from './answerVariants';
import { verbForm } from './ownSentence/lexicon';
import { Parsed, parseSentence } from './ownSentence/parser';
import { ruleWords } from './ownSentence/rules';
import { rubyToKana, stripRuby } from './rubyParser';
import { findVocabHints } from './vocabHints';

export const GENERATOR_BANK: Record<string, GeneratorPoint> = {
  ...GENERATOR_N5,
  ...GENERATOR_N4,
  ...GENERATOR_JLPT,
};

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

function fillExplanation(point: GeneratorPoint, sentence: GeneratorSentence, parsed: ParsedSentence) {
  return point.explanation
    .replace('{a}', parsed.answers[0].replace(/[。、]$/, ''))
    .replace('{b}', (sentence.base ?? '').replace(/ \(.*\)$/, ''))
    .replace('{s}', parsed.full)
    .replace(/。\.$/, '。');
}

/** Remaining sentence order per grammar point, so no sentence repeats before all had their turn. */
const remaining = new Map<string, number[]>();

function nextSentence(
  grammarId: string,
  point: GeneratorPoint,
  rng: () => number,
  accepts: (sentence: GeneratorSentence) => boolean,
): GeneratorSentence | null {
  const usable = point.sentences.map((_, i) => i).filter((i) => accepts(point.sentences[i]));
  if (usable.length === 0) return null;
  let bag = remaining.get(grammarId) ?? [];
  if (!bag.some((i) => usable.includes(i))) bag = [...new Set([...bag, ...usable])];
  const open = bag.filter((i) => usable.includes(i));
  const index = open[Math.floor(rng() * open.length) % open.length];
  remaining.set(grammarId, bag.filter((i) => i !== index));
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

/** Words that say nothing about a topic. */
const NO_HELPERS = new Set(['私', 'とても', 'もう', 'まだ', 'あまり', '全然', 'これ', 'それ', 'あれ', '前']);

/** 話 found in 話して is the verb 話す. */
function asUsedIn(sentence: Parsed, { jp, de }: VocabHint): VocabHint {
  const [word, reading = word] = jp.split(/ \(|\)/);
  if (sentence.tokens.some((t) => t.lemma === reading)) return { jp, de };
  const verb = sentence.tokens.map((t) => t.form?.verb).find((v) => v && verbForm(v, 'masuStem') === reading);
  const entry = verb && FULL_VOCAB_LIST.find((v) => v.reading === verb.kana && v.jp[0] === word[0]);
  return entry ? { jp: `${entry.jp} (${entry.reading})`, de: entry.de } : { jp, de };
}

/** Task to write an own sentence. A sentence of the bank gives the helper words and the example. */
export function generateOwnSentenceExercise(
  grammarId: string,
  rng: () => number = Math.random,
  accepts: (sentence: string) => boolean = () => true,
): Exercise | null {
  const point = GENERATOR_BANK[grammarId];
  const grammar = getGrammarById(grammarId);
  if (!point || !grammar) return null;
  // Words that belong to the rule itself would give it away.
  const taken = ruleWords(grammarId);
  let best: { sentence: GeneratorSentence; hints: VocabHint[] } | null = null;
  for (let i = 0; i < 4 && (best?.hints.length ?? 0) < 2; i += 1) {
    const sentence = nextSentence(grammarId, point, rng, ({ jp }) => accepts(parseGeneratorSentence(jp).full));
    if (!sentence) return null;
    const { full } = parseGeneratorSentence(sentence.jp);
    const parsed = parseSentence(stripRuby(full));
    const hints = findVocabHints(full).map((hint) => asUsedIn(parsed, hint)).filter(({ jp }) => {
      const [word, reading = word] = jp.split(/ \(|\)/);
      return reading.length > 1 && !NO_HELPERS.has(word) && !taken.has(word) && !taken.has(reading);
    });
    if (!best || hints.length > best.hints.length) best = { sentence, hints };
  }
  if (!best) return null;
  const { sentence, hints } = best;
  return {
    id: `gen-${grammarId}-own-${Math.floor(rng() * 1_000_000)}`,
    grammarId,
    type: 'own',
    isGenerated: true,
    hint: point.hint,
    explanationDe: grammar.summaryDe,
    promptDe: `Bau einen eigenen Satz mit „${grammar.pattern}“.`,
    // The verb usually stands last, so it stays in.
    vocabHints: hints.length > 3 ? [...hints.slice(0, 2), hints[hints.length - 1]] : hints,
    displayAnswer: parseGeneratorSentence(sentence.jp).full,
    exampleDe: sentence.de,
  };
}

/**
 * Creates a fresh exercise for a grammar point from the sentence bank.
 * Without a preferred type (or for one that cannot be generated) the type is random.
 * `accepts` gets the sentence and the part to be written and leaves out what does not fit yet; null if none is left.
 */
export function generateExerciseForGrammar(
  grammarId: string,
  preferredType?: ExerciseType,
  rng: () => number = Math.random,
  accepts?: (sentence: string, written: string) => boolean,
): Exercise | null {
  const point = GENERATOR_BANK[grammarId];
  if (!point) return null;
  const type =
    GENERATED_TYPES.find((t) => t === preferredType) ??
    GENERATED_TYPES[Math.floor(rng() * GENERATED_TYPES.length) % GENERATED_TYPES.length];
  const sentence = nextSentence(grammarId, point, rng, (s) => {
    if (!accepts) return true;
    const { full, answers } = parseGeneratorSentence(s.jp);
    return accepts(full, type === 'puzzle' ? '' : type === 'cloze' ? answers[0] : full);
  });
  return sentence && buildGeneratedExercise(grammarId, type, sentence, Math.floor(rng() * 1_000_000));
}
