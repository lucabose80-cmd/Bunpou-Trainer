import { describe, expect, it } from 'vitest';
import { ExamPart, EXAM_TEMPLATES, fixedQuestions } from '../../data/exam';
import { generate } from '../../data/exam/generatorTools';
import { JlptLevel } from '../../types/grammar';
import { examText, examWordDisplay } from '../examScript';
import { parseRuby, stripRuby } from '../rubyParser';
import { spaceWords } from '../wordSpacing';

/** The text as printed; `[…]` marks furigana. */
function printed(text: string, level: JlptLevel, part: ExamPart): string {
  const display = examWordDisplay(level, part);
  return parseRuby(examText(text, level, part))
    .map((s) => {
      if (s.type === 'text') return s.value;
      const as = display(s.base);
      return as === 'ruby' ? `${s.base}[${s.rt}]` : as === 'hiragana' ? s.rt : s.base;
    })
    .join('');
}

describe('Exam script', () => {
  // Sentences of the official sample booklets, in the notation of this app.
  it.each<[string, JlptLevel, ExamPart, string]>([
    ['教室[きょうしつ]で{書いて}ください。', 'N5', 'kanjiReading', 'きょうしつで {書いて} ください。'],
    ['昨日[きのう]は{かいしゃ}を休[やす]みました。', 'N5', 'orthography', 'きのうは {かいしゃ}を やすみました。'],
    ['先週[せんしゅう]デパートでかばん（　）くつなどを買[か]いました。', 'N5', 'grammarForm', '先週[せんしゅう] デパートで かばん （　） くつなどを 買[か]いました。'],
    ['今日[きょう]は勉強[べんきょう]をしました。', 'N5', 'midText', '今日[きょう]は べんきょうを しました。'],
    ['雑誌[ざっし]を見[み]てください。', 'N5', 'listenTask', 'ざっしを みて ください。'],
    ['今日[きょう]はとても{楽しかった}ですね。', 'N4', 'kanjiReading', '今日は とても {楽しかった}ですね。'],
    ['弟[おとうと]は喫茶店[きっさてん]でコーヒーを飲[の]んでいます。', 'N4', 'paraphrase', 'おとうとは きっさてんで コーヒーを 飲んで います。'],
    ['弟[おとうと]は小[ちい]さいとき、両親[りょうしん]（　）心配[しんぱい]させました。', 'N4', 'grammarForm', '弟[おとうと]は 小さい とき、両親[りょうしん] （　） 心配[しんぱい]させました。'],
    ['先週[せんしゅう]、私[わたし]は友達[ともだち]の家[いえ]に遊[あそ]びに行[い]きました。', 'N4', 'midText', '先週、私は友達[ともだち]の家に遊[あそ]びに行きました。'],
    ['会社[かいしゃ]から歩[ある]いて行[い]けるから', 'N4', 'listenPoint', '会社[かいしゃ]から あるいて 行[い]けるから'],
  ])('%s (%s %s)', (text, level, part, expected) => {
    expect(printed(text, level, part)).toBe(expected);
  });
});

describe('spaceWords', () => {
  it.each([
    '分かりませんでした。',
    'とても 楽しかったです。',
    '出かけますから、いっしょに 行かない？',
    '忘れて しまいました。',
    'お母さんの 買い物に 行きたいです。',
    '一か月で 食べられるように なりました。',
    '朝ごはんを 食べなかったからです。',
    'ケーキ屋で りんごなどを 買いました。',
    '二十個以上 できました。',
    'わたしは もらった かばんが 大好きです。',
  ])('%s', (sentence) => {
    expect(spaceWords(sentence.replace(/ /g, ''))).toBe(sentence);
  });

  it('only adds spaces, never inside a word with a reading', () => {
    const questions = [...fixedQuestions().values(), ...EXAM_TEMPLATES.flatMap((t) => generate(t, 1) ?? [])];
    for (const text of questions.flatMap((q) => [q.prompt, q.passage ?? '', ...q.choices])) {
      const spaced = spaceWords(text);
      expect(spaced.replace(/ /g, '')).toBe(text.replace(/ /g, ''));
      expect(stripRuby(spaced)).not.toContain('[');
      // Endings that never stand alone.
      expect(spaced).not.toMatch(/ (?:で した|せん|んで|って(?! )|った|ない(?=です))/);
    }
  });
});
