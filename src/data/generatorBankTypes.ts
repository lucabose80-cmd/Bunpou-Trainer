/**
 * Sentence bank for dynamically generated exercises.
 *
 * Every sentence is written out in full (Japanese and German) instead of being glued together from
 * word lists, so each generated exercise is grammatical, idiomatic and makes sense.
 *
 * Notation of `jp`:
 *   漢字[かんじ]  furigana, required for every kanji
 *   /           boundary between two puzzle tiles
 *   {…}         gap of the cloze; `{が|けど}` lists further correct answers after the first one
 */
export interface GeneratorSentence {
  de: string;
  jp: string;
  /** Word to conjugate, shown as the cloze cue. */
  base?: string;
  /** Overrides the distractor of the grammar point. */
  distractor?: string;
}

export interface GeneratorPoint {
  /** Pattern named in translate prompts when several patterns would fit the German sentence. */
  use?: string;
  cue: string;
  hint: string;
  /** `{a}` = answer in the gap, `{b}` = word to conjugate, `{s}` = whole sentence. */
  explanation: string;
  /** Extra puzzle tile that does not belong into the sentence. */
  distractor: string;
  sentences: GeneratorSentence[];
}

type Row = [de: string, jp: string, base?: string, distractor?: string];

export function definePoint(
  meta: Omit<GeneratorPoint, 'sentences'>,
  rows: Row[],
): GeneratorPoint {
  return {
    ...meta,
    sentences: rows.map(([de, jp, base, distractor]) => ({ de, jp, base, distractor })),
  };
}
