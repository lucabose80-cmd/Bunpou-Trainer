import { describe, expect, it } from 'vitest';
import { EXERCISES, GRAMMAR_POINTS } from '../../data';
import { ADJ_FORM_LABELS, CONJUGATION_ADJS, CONJUGATION_VERBS, VERB_FORM_LABELS } from '../../data/conjugationBank';
import { LISTENING_BANK } from '../../data/listeningBank';
import { READING_BANK } from '../../data/readingBank';
import { conjugateAdj, conjugateVerb } from '../japaneseConjugator';
import { generateJapaneseReading } from '../practiceGenerators';
import { annotateReading, hintToRuby, rubyToKana, stripRuby } from '../rubyParser';
import { generateExerciseForGrammar } from '../sentenceGenerator';

const KANJI = /[\u4e00-\u9faf々]/;

describe('annotateReading', () => {
  it.each([
    ['好き', 'すき', '好[す]き'],
    ['仕事の後で', 'しごとのあとで', '仕事[しごと]の後[あと]で'],
    ['飲み物', 'のみもの', '飲[の]み物[もの]'],
    ['ときどき', 'ときどき', 'ときどき'],
    ['好き', 'きらい', 'きらい'],
  ])('%s (%s) becomes %s', (word, reading, ruby) => {
    expect(annotateReading(word, reading)).toBe(ruby);
  });

  it('fits every conjugated form and every glossary entry', () => {
    const words: [string, string][] = [
      ...CONJUGATION_VERBS.flatMap((v) => VERB_FORM_LABELS.map((f) => conjugateVerb(v, f.form))),
      ...CONJUGATION_ADJS.flatMap((a) => ADJ_FORM_LABELS.map((f) => conjugateAdj(a, f.form))),
    ].map((c) => [c.dict, c.kana]);
    const passages = [
      ...READING_BANK,
      ...Array.from({ length: 60 }, (_, s) => [generateJapaneseReading('N5', s), generateJapaneseReading('N4', s)]).flat(),
    ];
    for (const p of passages) for (const g of p.glossary) words.push([g.jp, g.reading]);
    const wrong = words.filter(([w, r]) => KANJI.test(w) && stripRuby(annotateReading(w, r)) !== w);
    expect(wrong).toEqual([]);
  });
});

describe('Texts without learned kanji', () => {
  it('leave no kanji in word hints, sentences and recordings', () => {
    const exercises = [
      ...EXERCISES,
      ...GRAMMAR_POINTS.flatMap((g) => Array.from({ length: 30 }, () => generateExerciseForGrammar(g.id, 'translate'))),
    ];
    const shown = [
      ...exercises.flatMap((e) => (e && 'vocabHints' in e ? (e.vocabHints ?? []) : [])).map((h) => hintToRuby(h.jp)),
      ...LISTENING_BANK.map((l) => l.transcriptRuby),
    ];
    expect([...new Set(shown.filter((text) => KANJI.test(rubyToKana(text))))]).toEqual([]);
  });
});
