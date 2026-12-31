import { CONJUGATION_VERBS } from '../data/conjugationBank';
import { FormLesson, FormQuestion } from '../data/formLessons';
import { explainVerbForm, orderMistakes, pickWrongForms, typicalVerbMistakes } from './formDrill';
import { conjugateVerb, VerbForm } from './japaneseConjugator';
import { createRandom, seedFrom, shuffle } from './random';

export interface FormPracticeQuestion {
  promptDe: string;
  baseRuby: string;
  meaningDe?: string;
  answer: string;
  /** Ruby, the right answer included. */
  choices: string[];
  explanationDe: string;
}

const FALLBACK_FORMS: VerbForm[] = ['nai', 'masu', 'te', 'volitional'];

function buildVerbQuestion(lesson: FormLesson, form: VerbForm, dict: string): FormPracticeQuestion {
  const verb = CONJUGATION_VERBS.find((v) => v.dict === dict);
  if (!verb) throw new Error(`Unknown practice verb: ${dict}`);
  const answer = conjugateVerb(verb, form);
  const random = createRandom(seedFrom(`${lesson.id}-${dict}`));
  const explanation = explainVerbForm(verb, form);
  const wrong = pickWrongForms(
    answer,
    [...orderMistakes(typicalVerbMistakes(verb, form), explanation.isException, random), ...FALLBACK_FORMS.map((f) => conjugateVerb(verb, f))],
    2,
  );
  return {
    promptDe: `${lesson.titleDe.replace(/^.* & /, '').replace(/ \(.*\)$/, '')} von:`,
    baseRuby: verb.ruby,
    meaningDe: verb.meaningDe,
    answer: answer.ruby,
    choices: shuffle([answer.ruby, ...wrong.map((w) => w.ruby)], random),
    explanationDe: explanation.textDe,
  };
}

function buildWrittenQuestion({ promptDe, base, answer, wrong, explanationDe }: FormQuestion): FormPracticeQuestion {
  return {
    promptDe,
    baseRuby: base,
    answer,
    choices: shuffle([answer, ...wrong], createRandom(seedFrom(answer))),
    explanationDe,
  };
}

export function buildFormPractice(lesson: FormLesson): FormPracticeQuestion[] {
  return lesson.practice.map((item) =>
    typeof item === 'string' ? buildVerbQuestion(lesson, lesson.verbForm!, item) : buildWrittenQuestion(item),
  );
}
