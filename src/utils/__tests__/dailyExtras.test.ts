import { describe, expect, it } from 'vitest';
import { EXERCISES, GRAMMAR_POINTS } from '../../data';
import { FORM_LESSONS, FormId } from '../../data/formLessons';
import { VOCAB_DICTIONARY } from '../../data/vocabBank';
import { GrammarProgress, VocabProgress } from '../../types/grammar';
import {
  buildDailyExtras,
  DailyExtraInput,
  LISTENING_UNLOCK,
  READING_UNLOCK,
} from '../dailyExtras';
import { createRandom } from '../random';
import { buildSession } from '../sessionEngine';
import { findForms } from '../verbForms';

const practiced = (mastery: number): GrammarProgress => ({
  mastery,
  correctCount: mastery,
  wrongCount: 0,
  streak: mastery,
  lastPracticedAt: '2026-12-20T10:00:00.000Z',
  nextDueAt: '2027-12-20T10:00:00.000Z',
});
const topics = (ids: string[], mastery = 1) => Object.fromEntries(ids.map((id) => [id, practiced(mastery)]));
const firstTopics = (n: number) => topics(GRAMMAR_POINTS.slice(0, n).map((g) => g.id));
const words = (n: number, exposures = 3): Record<string, VocabProgress> =>
  Object.fromEntries(
    VOCAB_DICTIONARY.filter((v) => v.level === 'N5')
      .slice(0, n)
      .map((v) => [v.jp, { exposures, lookups: 0, known: false, lastSeenAt: null }]),
  );
const input = (patch: Partial<DailyExtraInput>): DailyExtraInput => ({
  levelFilter: 'all',
  grammarProgress: {},
  vocabKnowledge: {},
  readingProgress: {},
  learnedForms: new Set(FORM_LESSONS.map((l) => l.id)),
  ...patch,
});
const sample = (i: DailyExtraInput, count = 2) =>
  Array.from({ length: 60 }, (_, seed) => buildDailyExtras(i, count, createRandom(seed)));
const kindsOf = (i: DailyExtraInput) => [...new Set(sample(i).flat().map((e) => e.kind))].sort();

describe('Übungen am Ende der Tages-Session', () => {
  it('kommen erst dazu, wenn sie zum Lernstand passen', () => {
    const none = new Set<FormId>();
    expect(kindsOf(input({ learnedForms: none }))).toEqual([]);
    expect(kindsOf(input({ learnedForms: none, vocabKnowledge: words(10, 1) }))).toEqual(['vocab']);
    expect(kindsOf(input({ learnedForms: new Set(['te']) }))).toEqual(['conjugation']);
    const known = words(400);
    expect(kindsOf(input({ grammarProgress: firstTopics(LISTENING_UNLOCK - 1), vocabKnowledge: known }))).not.toContain('listening');
    expect(kindsOf(input({ grammarProgress: firstTopics(READING_UNLOCK - 1), vocabKnowledge: known }))).not.toContain('reading');
  });

  it('bringen im Wechsel alle vier Arten, höchstens zwei je Session', () => {
    const i = input({ grammarProgress: firstTopics(30), vocabKnowledge: words(400) });
    expect(kindsOf(i)).toEqual(['conjugation', 'listening', 'reading', 'vocab']);
    for (const extras of sample(i)) {
      expect(new Set(extras.map((e) => e.kind)).size).toBe(2);
      for (const q of extras.flatMap((e) => e.questions)) {
        const values = q.choices.map((c) => c.value);
        expect(values).toContain(q.answer);
        expect(new Set(values).size).toBe(values.length);
        expect(values.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('fragen nur Formen ab, deren Lektion schon dran war', () => {
    const extras = sample(input({ learnedForms: new Set(['te']) })).flat();
    expect(extras.flatMap((e) => e.questions).every((q) => q.promptDe.includes('て-Form'))).toBe(true);
    const adj = sample(input({ learnedForms: new Set(['adj']) })).flat();
    expect(adj.flatMap((e) => e.questions).every((q) => /Verneinung \(nicht|Vergangenheit \(war/.test(q.promptDe))).toBe(true);
  });

  it('zeigen nur Texte, deren Formen alle schon gelernt sind', () => {
    const known = { grammarProgress: firstTopics(60), vocabKnowledge: words(400) };
    const n5: FormId[] = ['masu', 'adj', 'te', 'nai', 'ta'];
    for (const learned of [[], ['masu', 'te'], n5] as FormId[][]) {
      const learnedForms = new Set(learned);
      for (const text of sample(input({ ...known, learnedForms }), 4).flat().map((e) => e.textRuby ?? '')) {
        expect(findForms(text).filter((form) => !learnedForms.has(form)), text).toEqual([]);
      }
    }
    expect(kindsOf(input({ ...known, learnedForms: new Set(n5) }))).toEqual(['conjugation', 'listening', 'reading', 'vocab']);
  });

  it('halten sich an die gewählte Stufe und nehmen gelöste Texte zuletzt', () => {
    const i = input({ levelFilter: 'N5', grammarProgress: firstTopics(60), vocabKnowledge: words(400) });
    const all = buildDailyExtras(i, 4, createRandom(1));
    expect(all.every((e) => e.level === 'N5')).toBe(true);
    const first = all.find((e) => e.kind === 'reading')!;
    const solved = { [first.progressKey!]: { bestScore: 3, total: 3, passed: true, completedAt: '2026-12-28T10:00:00.000Z' } };
    const next = buildDailyExtras({ ...i, readingProgress: solved }, 4, createRandom(1)).find((e) => e.kind === 'reading')!;
    expect(next.progressKey).not.toBe(first.progressKey);
  });
});

describe('Fehler-Detektiv und Mini-Dialog', () => {
  const allIds = EXERCISES.map((e) => e.id);
  const typesAt = (mastery: number) => {
    const progress = topics(GRAMMAR_POINTS.map((g) => g.id), mastery);
    return new Set(
      Array.from({ length: 80 }, () =>
        buildSession({ mode: 'daily', levelFilter: 'all', count: 10 }, progress, [], allIds),
      )
        .flat()
        .map((ex) => ex.type),
    );
  };

  it('kommen auch wieder, wenn alle festen Aufgaben gelöst sind', () => {
    expect([...typesAt(2)].sort()).toEqual(['cloze', 'dialogue', 'fix', 'puzzle', 'translate']);
  });

  it('bleiben bei frischen Themen außen vor', () => {
    expect(typesAt(1).has('fix')).toBe(false);
    expect(typesAt(1).has('dialogue')).toBe(false);
  });
});
