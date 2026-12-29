import { describe, expect, it } from 'vitest';
import { EXAM_PARTS, EXAM_TEMPLATES, fixedQuestions, questionById } from '../../data/exam';
import { generate } from '../../data/exam/generatorTools';
import {
  audioScript,
  buildPractice,
  examItems,
  pickExam,
  scoreExam,
  seenKey,
  SeenQuestions,
} from '../examEngine';
import { extractReadVocabKeys } from '../vocabHints';
import { extractVocabKeysFromJapaneseText } from '../vocabKnowledge';
import { stripRuby } from '../rubyParser';

const LEVELS = ['N5', 'N4'] as const;
const VERSIONS = 60;
const GENERATED = EXAM_TEMPLATES.flatMap((t) => Array.from({ length: VERSIONS }, (_, i) => generate(t, i) ?? []).flat());
const EXAM_QUESTIONS = [...fixedQuestions().values(), ...GENERATED];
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

describe('exam generator', () => {
  it('gives every template its own name and plenty of versions', () => {
    const names = EXAM_TEMPLATES.map((t) => `${t.level}-${t.name}`);
    expect(new Set(names).size).toBe(names.length);
    for (const t of EXAM_TEMPLATES) {
      const versions = Array.from({ length: VERSIONS }, (_, i) => generate(t, i)).filter((q) => q !== null);
      expect(versions.length, t.name).toBeGreaterThan(VERSIONS / 5);
    }
  });

  it('leaves no slot open', () => {
    for (const q of GENERATED) {
      const text = JSON.stringify([q.prompt, q.passage, q.notice, q.audio?.map((a) => a.jp), q.choices, q.explanationDe]);
      expect(text, q.id).not.toMatch(/undefined|NaN|\$\{|[XYPZ](?![a-zäöü])/);
    }
  });

  it('builds a question again from its id', () => {
    for (const q of GENERATED.filter((_, i) => i % 97 === 0)) expect(questionById(q.id)).toEqual(q);
    expect(questionById('gen-N5-unknown-1-1')).toBeUndefined();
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

  it('never runs out: no question comes back for a long time, then only some', () => {
    for (const level of LEVELS) {
      const seen: SeenQuestions = {};
      for (let exam = 1; exam <= 60; exam += 1) {
        const items = Object.values(buildExam(level, exam * 31, seen)).flat();
        const known = items.filter((q) => seen[seenKey(q)]);
        if (exam <= 20) expect(known.map((q) => q.prompt), `${level} ${exam}`).toEqual([]);
        expect(known.length, `${level} ${exam}`).toBeLessThan(items.length / 5);
        for (const q of items) seen[seenKey(q)] = exam;
      }
    }
  });

  it('brings the oldest question back when nothing new is left', () => {
    const seen: SeenQuestions = {};
    for (const q of fixedQuestions().values()) seen[seenKey(q)] = q.id.startsWith('N5-') ? 1 : 9;
    const written = Object.values(buildExam('N5', 1, seen)).flat().filter((q) => fixedQuestions().has(q.id));
    expect(written.every((q) => seen[q.id] === 1)).toBe(true);
  });

  it('tests a single section', () => {
    for (const level of LEVELS) {
      const exam = examItems({ questionIds: pickExam(level, 9, {}, ['listening']), seed: 9 });
      expect(exam.vocab).toEqual([]);
      expect(exam.grammar).toEqual([]);
      const size = EXAM_PARTS.filter((p) => p.section === 'listening').reduce((sum, p) => sum + p.count[level], 0);
      expect(exam.listening.length).toBe(size);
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

  it('counts conjugated words under their dictionary form', () => {
    const keys = extractReadVocabKeys('毎朝[まいあさ]六時[ろくじ]に起[お]きます。電車[でんしゃ]に乗[の]ります。');
    expect(keys).toEqual(expect.arrayContaining(['毎朝', '起きる', '電車', '乗る']));
    expect(new Set(keys).size).toBe(keys.length);
  });
});
