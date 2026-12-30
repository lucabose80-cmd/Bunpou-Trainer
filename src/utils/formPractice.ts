import { CONJUGATION_VERBS } from '../data/conjugationBank';
import { FormLesson, FormQuestion } from '../data/formLessons';
import { ConjugatedSurface, conjugateVerb, VerbForm, VerbInput } from './japaneseConjugator';
import { createRandom, seedFrom, shuffle } from './random';

export interface FormPracticeQuestion {
  promptDe: string;
  baseRuby: string;
  meaningDe?: string;
  answer: string;
  /** Ruby, the right answer included. */
  choices: string[];
}

const TE_ENDINGS = ['って', 'んで', 'いて', 'して'];
const TA_ENDINGS = ['った', 'んだ', 'いた', 'した'];

/** What comes out if the rule of another verb group is used; that is the usual mistake. */
function typicalMistakes(verb: VerbInput, form: VerbForm): ConjugatedSurface[] {
  const asClass = (verbClass: 'ichidan' | 'godan') => conjugateVerb({ ...verb, verbClass }, form);
  const mistakes: ConjugatedSurface[] = [];
  if (verb.verbClass === 'godan' && (form === 'te' || form === 'ta')) {
    const stem = (s: string) => s.slice(0, -1);
    for (const ending of form === 'te' ? TE_ENDINGS : TA_ENDINGS) {
      mistakes.push({
        dict: stem(verb.dict) + ending,
        kana: stem(verb.kana) + ending,
        ruby: stem(verb.ruby) + ending,
      });
    }
  }
  if (verb.verbClass !== 'ichidan') mistakes.push(asClass('ichidan'));
  // 起きれる is common in spoken Japanese, so it must not count as wrong.
  if (verb.dict.endsWith('る') && verb.verbClass !== 'godan' && form !== 'potential') mistakes.push(asClass('godan'));
  return mistakes;
}

const FALLBACK_FORMS: VerbForm[] = ['nai', 'masu', 'te', 'volitional'];

function buildVerbQuestion(lesson: FormLesson, form: VerbForm, dict: string): FormPracticeQuestion {
  const verb = CONJUGATION_VERBS.find((v) => v.dict === dict);
  if (!verb) throw new Error(`Unknown practice verb: ${dict}`);
  const answer = conjugateVerb(verb, form);
  const random = createRandom(seedFrom(`${lesson.id}-${dict}`));
  const wrong = new Map<string, string>();
  for (const option of [
    ...shuffle(typicalMistakes(verb, form), random),
    ...FALLBACK_FORMS.map((f) => conjugateVerb(verb, f)),
  ]) {
    // 来[く]て and 来[き]て look the same as soon as the kanji is learned.
    const isNew = option.kana !== answer.kana && option.dict !== answer.dict;
    if (isNew && wrong.size < 2) wrong.set(option.dict, option.ruby);
  }
  return {
    promptDe: `${lesson.titleDe.replace(/^.* & /, '').replace(/ \(.*\)$/, '')} von:`,
    baseRuby: verb.ruby,
    meaningDe: verb.meaningDe,
    answer: answer.ruby,
    choices: shuffle([answer.ruby, ...wrong.values()], random),
  };
}

function buildWrittenQuestion({ promptDe, base, answer, wrong }: FormQuestion): FormPracticeQuestion {
  return {
    promptDe,
    baseRuby: base,
    answer,
    choices: shuffle([answer, ...wrong], createRandom(seedFrom(answer))),
  };
}

export function buildFormPractice(lesson: FormLesson): FormPracticeQuestion[] {
  return lesson.practice.map((item) =>
    typeof item === 'string' ? buildVerbQuestion(lesson, lesson.verbForm!, item) : buildWrittenQuestion(item),
  );
}
