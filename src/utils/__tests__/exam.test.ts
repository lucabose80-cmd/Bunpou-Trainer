import { describe, expect, it } from 'vitest';
import { EXAM_PARTS, examPool } from '../../data/exam';
import {
  audioScript,
  buildPractice,
  examItems,
  newExamsLeft,
  pickExam,
  scoreExam,
  SeenQuestions,
} from '../examEngine';
import { extractVocabKeysFromJapaneseText } from '../vocabKnowledge';
import { stripRuby } from '../rubyParser';

const LEVELS = ['N5', 'N4'] as const;
const EXAM_QUESTIONS = examPool();
const buildExam = (level: (typeof LEVELS)[number], seed: number, seen: SeenQuestions = {}) =>
  examItems({ questionIds: pickExam(level, seed, seen), seed });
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
        // No word, sentence or template twice in one exam.
        const topics = new Map<string, string>();
        for (const q of items) {
          for (const topic of q.topics ?? []) {
            expect(topics.get(topic) ?? q.groupId, `${level} ${seed} ${topic}`).toBe(q.groupId);
            topics.set(topic, q.groupId);
          }
        }
      }
      expect(buildExam(level, 7)).toEqual(buildExam(level, 7));
      expect(buildExam(level, 7)).not.toEqual(buildExam(level, 8));
    }
  });

  it('repeats no question for at least five exams, then brings the oldest first', () => {
    for (const level of LEVELS) {
      const seen: SeenQuestions = {};
      expect(newExamsLeft(level, seen)).toBeGreaterThanOrEqual(5);
      for (let exam = 1; exam <= 5; exam += 1) {
        const ids = pickExam(level, exam * 31, seen);
        expect(ids.filter((id) => seen[id]), `${level} ${exam}`).toEqual([]);
        for (const id of ids) seen[id] = exam;
      }
      for (const q of EXAM_QUESTIONS) seen[q.id] ??= 9;
      expect(newExamsLeft(level, seen)).toBe(0);
      const again = pickExam(level, 1, seen);
      const context = again.filter((id) => id.includes('-context-'));
      expect(context.every((id) => seen[id] < 9)).toBe(true);
    }
  });

  it('restores an exam from its ids', () => {
    const questionIds = pickExam('N4', 5, {});
    const items = Object.values(examItems({ questionIds, seed: 5 })).flat();
    expect(items.map((q) => q.id)).toEqual(questionIds);
    expect(examItems({ questionIds, seed: 5 })).toEqual(examItems({ questionIds, seed: 5 }));
  });

  it('moves the right answer around', () => {
    const positions = new Set(Object.values(buildExam('N5', 3)).flat().map((q) => q.correct));
    expect(positions.size).toBe(4);
  });

  it('reads choices aloud that are not printed', () => {
    const [item] = buildPractice('N5', 'listenResponse', 1, {});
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
