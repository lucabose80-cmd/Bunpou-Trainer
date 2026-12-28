import { JlptLevel } from '../../types/grammar';
import { rubyToKana, stripRuby } from '../../utils/rubyParser';

/** The three timed blocks of the JLPT N5/N4. */
export type ExamSection = 'vocab' | 'grammar' | 'listening';

export type ExamPart =
  | 'kanjiReading'
  | 'orthography'
  | 'context'
  | 'paraphrase'
  | 'usage'
  | 'grammarForm'
  | 'sentenceOrder'
  | 'textGrammar'
  | 'shortText'
  | 'midText'
  | 'infoSearch'
  | 'listenTask'
  | 'listenPoint'
  | 'listenUtterance'
  | 'listenResponse';

export interface AudioLine {
  /** N = narrator, F = first voice, M = second voice. */
  voice: 'N' | 'F' | 'M';
  jp: string;
}

export interface ExamNotice {
  title: string;
  rows: [label: string, value: string][];
  notes?: string[];
}

export interface ExamQuestion {
  id: string;
  level: JlptLevel;
  part: ExamPart;
  /** Questions that belong to the same text share a group and stay together. */
  groupId: string;
  /** An exam never holds two questions that share a topic (same word, sentence or pattern). */
  topics?: string[];
  /** Generated questions are remembered by their content, not by their number. */
  seenKey?: string;
  /** Japanese question or sentence; `{…}` marks the underlined word, `（　）` a gap. */
  prompt: string;
  passage?: string;
  notice?: ExamNotice;
  /** Scene for "What do you say?" questions. */
  scene?: string;
  audio?: AudioLine[];
  /** Choices are only heard; their text appears with the solution. */
  choicesHidden?: boolean;
  /** All choices in ruby notation, the correct one first. */
  choices: string[];
  /** Words whose reading or spelling is asked must appear without furigana. */
  plainChoices?: boolean;
  explanationDe: string;
}

/** 食べる and 食べます ask for the same kanji. */
export const kanjiTopic = (word: string) => `k:${stripRuby(word).replace(/[^\u4e00-\u9faf々]/g, '')}`;

type Choices = string;
const split = (choices: Choices) => choices.split('|');

export class ExamBuilder {
  readonly questions: ExamQuestion[] = [];

  /** A second question set needs its own `idPrefix`. */
  constructor(private readonly level: JlptLevel, private readonly idPrefix: string = level) {}

  private add(part: ExamPart, question: Omit<ExamQuestion, 'id' | 'level' | 'part' | 'groupId'>, group?: string) {
    const nr = this.questions.filter((q) => q.part === part).length + 1;
    const id = `${this.idPrefix}-${part}-${nr}`;
    this.questions.push({ ...question, id, level: this.level, part, groupId: group ?? id });
  }

  /** `{漢字[かな]}` is asked twice: once for the reading, once for the spelling. */
  kanji(rows: [sentence: string, de: string, wrongReadings: Choices, wrongSpellings: Choices][]) {
    for (const [sentence, de, wrongReadings, wrongSpellings] of rows) {
      const target = sentence.match(/\{(.+?)\}/)?.[1] ?? '';
      const explanationDe = `${target} = ${de}.`;
      this.add('kanjiReading', {
        prompt: sentence.replace(target, stripRuby(target)),
        choices: [rubyToKana(target), ...split(wrongReadings)],
        plainChoices: true,
        topics: [kanjiTopic(target)],
        explanationDe,
      });
      this.add('orthography', {
        prompt: sentence.replace(target, rubyToKana(target)),
        choices: [stripRuby(target), ...split(wrongSpellings)],
        plainChoices: true,
        topics: [kanjiTopic(target)],
        explanationDe,
      });
    }
    return this;
  }

  /** One sentence with a gap or an underlined word and four choices. */
  sentences(part: 'context' | 'paraphrase' | 'grammarForm', rows: [prompt: string, choices: Choices, explanationDe: string][]) {
    for (const [prompt, choices, explanationDe] of rows) {
      this.add(part, { prompt, choices: split(choices), explanationDe });
    }
    return this;
  }

  /** Which of four sentences uses the word correctly? */
  usage(rows: [word: string, de: string, choices: Choices][]) {
    for (const [word, de, choices] of rows) {
      this.add('usage', { prompt: `{${word}}`, choices: split(choices), explanationDe: `${word} = ${de}.` });
    }
    return this;
  }

  /** `tiles` are in the right order; the question asks for the tile at the star. */
  order(rows: [before: string, tiles: string, after: string, de: string][]) {
    rows.forEach(([before, tiles, after, de], i) => {
      const parts = tiles.split('/');
      const star = [2, 1, 2, 0][i % 4];
      const blanks = parts.map((_, p) => (p === star ? '＿★＿' : '＿＿＿')).join(' ');
      this.add('sentenceOrder', {
        prompt: `${before} ${blanks} ${after}`,
        choices: [parts[star], ...parts.filter((_, p) => p !== star)],
        explanationDe: `${before}${parts.join('')}${after} = ${de}`,
      });
    });
    return this;
  }

  /** Connected text whose numbered gaps are the questions. */
  textGrammar(passage: string, gaps: [choices: Choices, explanationDe: string][]) {
    const group = `${this.idPrefix}-text-${this.questions.length}`;
    gaps.forEach(([choices, explanationDe], i) => {
      this.add('textGrammar', { prompt: `（${i + 1}）に何[なに]を入[い]れますか。`, passage, choices: split(choices), explanationDe }, group);
    });
    return this;
  }

  reading(part: 'shortText' | 'midText', passage: string, items: [prompt: string, choices: Choices, explanationDe: string][]) {
    const group = `${this.idPrefix}-text-${this.questions.length}`;
    for (const [prompt, choices, explanationDe] of items) {
      this.add(part, { prompt, passage, choices: split(choices), explanationDe }, group);
    }
    return this;
  }

  info(notice: ExamNotice, items: [prompt: string, choices: Choices, explanationDe: string][]) {
    const group = `${this.idPrefix}-text-${this.questions.length}`;
    for (const [prompt, choices, explanationDe] of items) {
      this.add('infoSearch', { prompt, notice, choices: split(choices), explanationDe }, group);
    }
    return this;
  }

  /** `lines` start with `F:` or `M:`. The question is heard before and after the conversation. */
  dialogue(
    part: 'listenTask' | 'listenPoint',
    rows: [situation: string, question: string, lines: string[], choices: Choices, explanationDe: string][],
  ) {
    for (const [situation, prompt, lines, choices, explanationDe] of rows) {
      this.add(part, {
        prompt,
        audio: [
          { voice: 'N', jp: `${situation}${prompt}` },
          ...lines.map((line) => ({ voice: line[0] as 'F' | 'M', jp: line.slice(2) })),
          { voice: 'N', jp: prompt },
        ],
        choices: split(choices),
        explanationDe,
      });
    }
    return this;
  }

  utterance(rows: [scene: string, situation: string, choices: Choices, explanationDe: string][]) {
    for (const [scene, situation, choices, explanationDe] of rows) {
      const prompt = `${situation}何[なん]と言[い]いますか。`;
      this.add('listenUtterance', {
        prompt,
        scene,
        audio: [{ voice: 'N', jp: prompt }],
        choicesHidden: true,
        choices: split(choices),
        explanationDe,
      });
    }
    return this;
  }

  response(rows: [line: string, choices: Choices, explanationDe: string][]) {
    for (const [line, choices, explanationDe] of rows) {
      this.add('listenResponse', {
        prompt: line.slice(2),
        audio: [{ voice: line[0] as 'F' | 'M', jp: line.slice(2) }],
        choicesHidden: true,
        choices: split(choices),
        explanationDe,
      });
    }
    return this;
  }
}
