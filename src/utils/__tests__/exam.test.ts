import { describe, expect, it } from 'vitest';
import { EXAM_PARTS, EXAM_QUESTIONS } from '../../data/exam';
import { audioScript, buildExam, buildPractice, scoreExam } from '../examEngine';
import { extractVocabKeysFromJapaneseText } from '../vocabKnowledge';
import { stripRuby } from '../rubyParser';

const LEVELS = ['N5', 'N4'] as const;
const withoutRuby = (s: string) => s.replace(/[\u4e00-\u9faf々]+\[[^\]]+\]/g, '');

describe('exam questions', () => {
  it('have unique ids and different choices', () => {
    expect(new Set(EXAM_QUESTIONS.map((q) => q.id)).size).toBe(EXAM_QUESTIONS.length);
    for (const q of EXAM_QUESTIONS) {
      expect(q.choices.length, q.id).toBe(q.choicesHidden ? 3 : 4);
      expect(new Set(q.choices.map(stripRuby)).size, q.id).toBe(q.choices.length);
    }
  });

  it('have a reading for every kanji except the asked word', () => {
    for (const q of EXAM_QUESTIONS) {
      const texts = [
        q.explanationDe,
        q.passage ?? '',
        ...(q.audio ?? []).map((a) => a.jp),
        ...(q.notice ? [q.notice.title, ...q.notice.rows.flat(), ...(q.notice.notes ?? [])] : []),
        ...(q.plainChoices ? [q.prompt.replace(/\{.+?\}/, '')] : [q.prompt, ...q.choices]),
      ];
      for (const text of texts) expect(withoutRuby(text), q.id).not.toMatch(/[\u4e00-\u9faf]/);
    }
  });
});

describe('exam engine', () => {
  it('builds complete exams that stay the same for one seed', () => {
    for (const level of LEVELS) {
      for (let seed = 1; seed <= 40; seed += 1) {
        const items = Object.values(buildExam(level, seed)).flat();
        for (const part of EXAM_PARTS) {
          expect(items.filter((q) => q.part === part.id).length, `${level} ${part.id}`).toBe(part.count[level]);
        }
        expect(items.every((q) => q.level === level && q.shown[q.correct] === q.choices[0])).toBe(true);
        const kanji = items.filter((q) => q.part === 'kanjiReading' || q.part === 'orthography');
        expect(new Set(kanji.map((q) => q.explanationDe)).size).toBe(kanji.length);
      }
      expect(buildExam(level, 7)).toEqual(buildExam(level, 7));
      expect(buildExam(level, 7)).not.toEqual(buildExam(level, 8));
    }
  });

  it('moves the right answer around', () => {
    const positions = new Set(Object.values(buildExam('N5', 3)).flat().map((q) => q.correct));
    expect(positions.size).toBe(4);
  });

  it('reads choices aloud that are not printed', () => {
    const [item] = buildPractice('N5', 'listenResponse', 1);
    const spoken = audioScript(item).map((l) => l.jp);
    expect(spoken[0]).toBe(item.prompt);
    for (const choice of item.shown) expect(spoken).toContain(choice);
  });

  it('needs a minimum in both parts to pass', () => {
    const exam = buildExam('N5', 1);
    const right = (items: typeof exam.vocab) => Object.fromEntries(items.map((q) => [q.id, q.correct]));
    const all = { ...right(exam.vocab), ...right(exam.grammar), ...right(exam.listening) };
    expect(scoreExam('N5', exam, all)).toMatchObject({ totalPoints: 180, passed: true });
    expect(scoreExam('N5', exam, { ...right(exam.vocab), ...right(exam.grammar) })).toMatchObject({
      totalPoints: 120,
      listeningPoints: 0,
      passed: false,
    });
    expect(scoreExam('N5', exam, {}).totalPoints).toBe(0);
  });
});

describe('read words', () => {
  it('counts whole words only', () => {
    const keys = (s: string) => extractVocabKeysFromJapaneseText(s);
    expect(keys('猫[ねこ]はいます。')).not.toContain('はい');
    expect(keys('はい、そうです。')).toContain('はい');
    expect(keys('電車[でんしゃ]に乗[の]ります。')).toContain('電車');
    expect(keys('電車[でんしゃ]に乗[の]ります。')).not.toContain('車');
  });
});
