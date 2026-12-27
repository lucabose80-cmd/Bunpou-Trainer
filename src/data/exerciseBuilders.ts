import {
  ClozeExercise,
  DialogueExercise,
  FixExercise,
  PuzzleExercise,
  TranslateExercise,
} from '../types/grammar';
import { withFreeVariants } from '../utils/answerVariants';
import { rubyToKana, stripRuby } from '../utils/rubyParser';
import { findVocabHints } from '../utils/vocabHints';

/**
 * Builders for static exercises. All Japanese is given in ruby notation 漢字[かんじ];
 * accepted spellings (kanji and kana) are derived from it.
 */
interface Notes {
  hint: string;
  expl: string;
}

const unique = (items: string[]) => Array.from(new Set(items));
const plain = (ruby: string) => stripRuby(ruby).replace(/[。、？\s]+/g, '');
const kana = (ruby: string) => rubyToKana(ruby).replace(/[。、？\s]+/g, '');

/** `jp`: sentence with the gap as `{answer|other correct answer}`. */
export function cloze(
  grammarId: string,
  de: string,
  jp: string,
  cue: string,
  { hint, expl }: Notes,
): ClozeExercise {
  const match = jp.match(/^(.*?)\{(.+?)\}(.*)$/);
  if (!match) throw new Error(`Cloze without gap: ${jp}`);
  const answers = match[2].split('|');
  return {
    id: `ex-${grammarId}-cloze`,
    grammarId,
    type: 'cloze',
    promptDe: `„${de}“`,
    sentenceBefore: match[1],
    sentenceAfter: match[3],
    cue,
    acceptedAnswers: unique(answers.flatMap((a) => [plain(a), kana(a)])),
    acceptedKana: unique(answers.map(kana)),
    displayAnswer: answers[0],
    hint,
    explanationDe: expl,
  };
}

/** `jp`: tiles in the right order, separated by `/`. */
export function puzzle(
  grammarId: string,
  de: string,
  jp: string,
  distractor: string,
  { hint, expl }: Notes,
): PuzzleExercise {
  return {
    id: `ex-${grammarId}-puzzle`,
    grammarId,
    type: 'puzzle',
    promptDe: `Baue den Satz: „${de}“`,
    tokens: jp.split('/'),
    distractor,
    hint,
    explanationDe: expl,
  };
}

/** `jp`: segments separated by `/`, the wrong one written as `{wrong>right|other right one}`. */
export function fix(grammarId: string, de: string, jp: string, { hint, expl }: Notes): FixExercise {
  const parts = jp.split('/');
  const errorIndex = parts.findIndex((p) => p.startsWith('{'));
  const [wrong, right] = parts[errorIndex].slice(1, -1).split('>');
  const fixes = right.split('|');
  const swap = (value: string) => parts.map((p, i) => (i === errorIndex ? value : p));
  return {
    id: `ex-${grammarId}-fix`,
    grammarId,
    type: 'fix',
    promptDe: `Finde und korrigiere den Fehler: „${de}“`,
    segments: swap(wrong),
    errorIndex,
    acceptedFixes: unique(fixes.flatMap((f) => [plain(f), kana(f)])),
    acceptedFixesKana: unique(fixes.map(kana)),
    displayFix: fixes[0],
    correctedFullSentence: swap(fixes[0]).join(''),
    hint,
    explanationDe: expl,
  };
}

export function translate(
  grammarId: string,
  de: string,
  answers: string[],
  { hint, expl }: Notes,
): TranslateExercise {
  const variants = withFreeVariants(answers);
  return {
    id: `ex-${grammarId}-translate`,
    grammarId,
    type: 'translate',
    promptDe: `Schreibe auf Japanisch: „${de}“`,
    vocabHints: findVocabHints(answers[0]),
    acceptedAnswers: unique(variants.map(plain)),
    acceptedKana: unique(variants.map(kana)),
    displayAnswer: answers[0],
    hint,
    explanationDe: expl,
  };
}

export function dialogue(
  grammarId: string,
  contextDe: string,
  speakerA: DialogueExercise['speakerA'],
  replyGoalDe: string,
  answers: string[],
  { hint, expl }: Notes,
): DialogueExercise {
  const variants = withFreeVariants(answers);
  return {
    id: `ex-${grammarId}-dialogue`,
    grammarId,
    type: 'dialogue',
    contextDe,
    speakerA,
    replyGoalDe,
    vocabHints: findVocabHints(answers[0]),
    acceptedAnswers: unique(variants.map(plain)),
    acceptedKana: unique(variants.map(kana)),
    displayAnswer: answers[0],
    hint,
    explanationDe: expl,
  };
}
