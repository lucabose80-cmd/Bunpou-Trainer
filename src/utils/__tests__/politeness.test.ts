import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../../data';
import { Exercise } from '../../types/grammar';
import { evaluateExerciseAnswer, getPoliteness, toPlainForms } from '../politeness';
import { buildGeneratedExercise, GENERATOR_BANK } from '../sentenceGenerator';

const byId = (id: string): Exercise => EXERCISES.find((ex) => ex.id === id)!;
const generated = Object.entries(GENERATOR_BANK).flatMap(([id, point]) =>
  point.sentences.flatMap((s, i) =>
    (['cloze', 'translate'] as const).map((type) => buildGeneratedExercise(id, type, s, i)),
  ),
);

describe('toPlainForms', () => {
  it.each([
    ['水[みず]を飲[の]みます。', '水[みず]を飲[の]む'],
    ['映画[えいが]を見[み]ました。', '映画[えいが]を見[み]た'],
    ['京都[きょうと]へ行[い]きました。', '京都[きょうと]へ行[い]った'],
    ['友達[ともだち]は来[き]ませんでした。', '友達[ともだち]は来[こ]なかった'],
    ['本[ほん]を借[か]ります。', '本[ほん]を借[か]りる'],
    ['手紙[てがみ]を出[だ]します。', '手紙[てがみ]を出[だ]す'],
    ['日本語[にほんご]を勉強[べんきょう]します。', '日本語[にほんご]を勉強[べんきょう]する'],
    ['買[か]い物[もの]します。', '買[か]い物[もの]する'],
    ['食[た]べてみます。', '食[た]べてみる'],
    ['犬[いぬ]が三匹[さんびき]います。', '犬[いぬ]が三匹[さんびき]いる'],
    ['時間[じかん]がありません。', '時間[じかん]がない'],
    ['花[はな]はきれいですね。', '花[はな]はきれいだね'],
    ['コーヒーを飲[の]みたいです。', 'コーヒーを飲[の]みたい'],
    ['猫[ねこ]みたいです。', '猫[ねこ]みたいだ'],
    ['寒[さむ]いですから、窓[まど]を閉[し]めます。', '寒[さむ]いから、窓[まど]を閉[し]める'],
    ['大変[たいへん]ですが、楽[たの]しいです。', '大変[たいへん]だが、楽[たの]しい'],
    ['いいえ、まだです。', 'ううん、まだだ'],
  ])('%s → %s', (polite, plain) => {
    expect(toPlainForms(polite)[0]).toBe(plain);
  });

  it('leaves sentences without a polite ending alone', () => {
    expect(toPlainForms('窓[まど]を開[あ]けてください。')).toEqual([]);
    expect(toPlainForms('日本語[にほんご]の本[ほん]')).toEqual([]);
  });
});

describe('polite and plain answers', () => {
  it('accepts both forms where the task leaves the form open', () => {
    const ex = byId('n5-wa-ga-4');
    expect(getPoliteness(ex)?.asked).toBe('both');
    for (const answer of ['音楽が好きです', '音楽が好きだ', '音楽が好き', 'ongaku ga suki da']) {
      expect(evaluateExerciseAnswer(ex, answer).verdict, answer).toBe('correct');
    }
    expect(evaluateExerciseAnswer(ex, '音楽が好きだ').feedbackDe).toContain('einfache');
    expect(evaluateExerciseAnswer(ex, '音楽が好きです').feedbackDe).toContain('höfliche');
    expect(evaluateExerciseAnswer(ex, '音楽が嫌いだ').verdict).not.toBe('correct');
    expect(evaluateExerciseAnswer(byId('n5-wo-e-2'), '東京に行った').verdict).not.toBe('correct');
  });

  it('asks for the polite form where that form is practised', () => {
    const ex = byId('n5-masu-past-2');
    expect(getPoliteness(ex)?.asked).toBe('polite');
    expect(evaluateExerciseAnswer(ex, 'コーヒーを飲みませんでした').verdict).toBe('correct');
    const plain = evaluateExerciseAnswer(ex, 'コーヒーを飲まなかった');
    expect(plain.verdict).toBe('close');
    expect(plain.feedbackDe).toContain('einfache Form');
  });

  it('is not misled by "höflich" inside the German sentence', () => {
    const sentence = generated.find((ex) => ex.type === 'translate' && ex.displayAnswer.includes('丁寧'))!;
    expect(getPoliteness(sentence)?.asked).toBe('both');
  });

  it('handles every exercise: the shown forms count as announced', () => {
    for (const ex of [...EXERCISES, ...generated]) {
      const info = getPoliteness(ex);
      if (!info || ex.type === 'puzzle') continue;
      const polite = ex.type === 'fix' ? ex.displayFix : ex.displayAnswer;
      const label = `${ex.id}: ${polite} / ${info.plainDisplay}`;
      expect(info.plainDisplay, label).not.toMatch(/(です|ます|ません|でした|ました)[。？]?$/);
      const strip = (s: string) => s.replace(/\[[^\]]+\]/g, '');
      expect(evaluateExerciseAnswer(ex, strip(polite)).verdict, label).toBe('correct');
      expect(evaluateExerciseAnswer(ex, strip(info.plainDisplay)).verdict, label).toBe(
        info.asked === 'both' ? 'correct' : 'close',
      );
    }
  });
});
