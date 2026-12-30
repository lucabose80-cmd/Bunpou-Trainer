import { describe, expect, it } from 'vitest';
import { GRAMMAR_POINTS } from '../../data';
import { FORM_LESSONS, FormId } from '../../data/formLessons';
import { GrammarProgress, SessionConfig, UserState } from '../../types/grammar';
import { buildFormPractice } from '../formPractice';
import { stripRuby } from '../rubyParser';
import { buildSession, recordExerciseResult } from '../sessionEngine';
import { createDefaultState } from '../storage';
import { findForms, formIntroId, formsOfExercise, getLearnedForms } from '../verbForms';

const positions = new Map(GRAMMAR_POINTS.map((g, i) => [g.id, i]));

/** Plays a session like the app does and returns the lessons in the order they were shown. */
function play(state: UserState, config: SessionConfig): { state: UserState; lessons: FormId[]; tasks: string[] } {
  const lessons: FormId[] = [];
  const tasks = buildSession(
    config,
    state.progress,
    state.recentExerciseIds,
    state.completedStaticIds,
    getLearnedForms(state.seenIntroIds, state.progress),
  );
  let next = state;
  for (const ex of tasks) {
    const learned = getLearnedForms(next.seenIntroIds, next.progress);
    for (const form of formsOfExercise(ex).filter((f) => !learned.has(f))) {
      lessons.push(form);
      next = { ...next, seenIntroIds: [...next.seenIntroIds, formIntroId(form)] };
    }
    next = recordExerciseResult(next, ex.grammarId, ex.id, true);
  }
  return { state: next, lessons, tasks: tasks.map((ex) => ex.grammarId) };
}

describe('Formen erkennen', () => {
  it.each<[string, FormId[]]>([
    ['窓[まど]を開[あ]けてください。', ['te']],
    ['昨日[きのう]、本[ほん]を読[よ]みました。', []],
    ['寿司[すし]を食[た]べたいです。', []],
    ['昨日[きのう]買[か]った本[ほん]', ['ta']],
    ['コーヒーを飲[の]まないでください。', ['nai']],
    ['漢字[かんじ]が読[よ]めます。', ['potential']],
    ['ドアが開[あ]きます。', []],
    ['このかばんは高[たか]くないです。', ['adj']],
    ['これは危[あぶ]ないです。', []],
    ['学生[がくせい]じゃないです。', []],
    ['この本[ほん]は読[よ]みやすいです。', []],
    ['飲[の]まないようになりました。', ['nai']],
    ['日本[にほん]へ行[い]こうと思[おも]います。', ['volitional']],
  ])('%s', (jp, forms) => {
    expect(findForms(jp)).toEqual(forms);
  });
});

describe('Form-Lektionen', () => {
  it.each(FORM_LESSONS)('$id hat eindeutige Übungsfragen', (lesson) => {
    const questions = buildFormPractice(lesson);
    expect(questions.length).toBeGreaterThanOrEqual(3);
    for (const { answer, choices } of questions) {
      expect(choices).toContain(answer);
      expect(new Set(choices.map(stripRuby)).size, choices.join()).toBe(3);
    }
  });
});

describe('Abgefragt wird erst, was dran war', () => {
  it('bringt vor der て-Form keine Aufgabe, die sie braucht', () => {
    let state = createDefaultState();
    const seen: string[] = [];
    for (let i = 0; i < 40; i += 1) {
      const round = play(state, { mode: 'daily', levelFilter: 'all', count: 10 });
      state = round.state;
      if (round.lessons.includes('te')) {
        const newest = Math.max(...round.tasks.map((id) => positions.get(id)!));
        expect(newest).toBeGreaterThanOrEqual(positions.get('n5-te-form')!);
        expect(seen.every((id) => positions.get(id)! < positions.get('n5-te-form')!)).toBe(true);
        return;
      }
      seen.push(...round.tasks);
      // Next day: everything practiced so far has settled, so new topics come.
      state = { ...state, progress: Object.fromEntries(Object.entries(state.progress).map(([id, p]) => [id, { ...p, nextDueAt: '2099-01-01T00:00:00.000Z', lastPracticedAt: '2026-01-01T00:00:00.000Z' }])) };
    }
    throw new Error('て-Form never came up');
  });

  it('stellt neue Themen in Lernreihenfolge vor', () => {
    for (let i = 0; i < 20; i += 1) {
      const { tasks } = play(createDefaultState(), { mode: 'category', categoryId: 'requests', levelFilter: 'all', count: 8 });
      const order = tasks.map((id) => positions.get(id)!);
      expect(order).toEqual([...order].sort((a, b) => a - b));
    }
  });

  it('nimmt für Endlos-Sätze nur begonnene Themen', () => {
    const entry: GrammarProgress = { mastery: 1, correctCount: 1, wrongCount: 0, streak: 1, lastPracticedAt: '2026-12-20T10:00:00.000Z', nextDueAt: null };
    const started = GRAMMAR_POINTS.slice(0, 7).map((g) => g.id);
    const progress = Object.fromEntries(started.map((id) => [id, entry]));
    for (let i = 0; i < 20; i += 1) {
      const tasks = buildSession({ mode: 'endless', levelFilter: 'all', count: 10 }, progress, [], [], new Set());
      expect(tasks.every((ex) => started.includes(ex.grammarId))).toBe(true);
    }
    const first = buildSession({ mode: 'endless', levelFilter: 'all', count: 10 }, {}, [], [], new Set());
    expect(first.every((ex) => positions.get(ex.grammarId)! < 5)).toBe(true);
  });

  it('weicht bei anderen Themen auf Sätze ohne ungelernte Formen aus', () => {
    for (let i = 0; i < 30; i += 1) {
      const tasks = buildSession({ mode: 'topic', topicId: 'n5-ni-de', levelFilter: 'all', count: 10 }, {}, [], [], new Set(['masu']));
      expect(tasks.flatMap(formsOfExercise).filter((f) => f !== 'masu')).toEqual([]);
    }
  });

  it('zählt gemeisterte Themen aus der Zeit vor den Lektionen als gelernt', () => {
    const entry = (mastery: number) => ({ 'n5-te-form': { mastery, correctCount: 4, wrongCount: 0, streak: 4, lastPracticedAt: null, nextDueAt: null } });
    expect(getLearnedForms([], entry(4)).has('te')).toBe(true);
    expect(getLearnedForms([], entry(3)).has('te')).toBe(false);
    expect(getLearnedForms([formIntroId('te')], {}).has('te')).toBe(true);
  });
});
