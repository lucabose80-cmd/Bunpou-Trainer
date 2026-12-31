import { describe, expect, it } from 'vitest';
import { ADJ_FORM_LABELS, CONJUGATION_ADJS, CONJUGATION_VERBS, VERB_FORM_LABELS } from '../../data/conjugationBank';
import { FORM_LESSONS, FormId } from '../../data/formLessons';
import { GrammarProgress } from '../../types/grammar';
import { buildDailyExtras } from '../dailyExtras';
import {
  acceptedForms,
  buildFormQuestion,
  explainAdjForm,
  explainVerbForm,
  FORM_WRITING_STAGE,
  getReviewForms,
  isWrittenFormCorrect,
} from '../formDrill';
import { buildFormPractice } from '../formPractice';
import { AdjForm, conjugateAdj, conjugateVerb, VerbForm } from '../japaneseConjugator';
import { createRandom } from '../random';
import { parseRuby } from '../rubyParser';
import { recordFormAnswer } from '../sessionEngine';
import { createDefaultState } from '../storage';
import { formIntroId } from '../verbForms';

const verb = (dict: string) => CONJUGATION_VERBS.find((v) => v.dict === dict)!;
const adj = (dict: string) => CONJUGATION_ADJS.find((a) => a.dict === dict)!;
const ids = FORM_LESSONS.map((l) => l.id);
const entry = (patch: Partial<GrammarProgress>): GrammarProgress => ({
  mastery: 3, correctCount: 3, wrongCount: 0, streak: 3, lastPracticedAt: '2026-12-20T10:00:00.000Z', nextDueAt: '2099-01-01T00:00:00.000Z', ...patch,
});

describe('Ausnahmen', () => {
  it.each<[string, VerbForm, string]>([
    ['帰る', 'te', 'かえって'], ['入る', 'nai', 'はいらない'], ['走る', 'masu', 'はしります'], ['知る', 'ta', 'しった'],
    ['切る', 'te', 'きって'], ['着る', 'te', 'きて'], ['切る', 'potential', 'きれる'], ['行く', 'ta', 'いった'],
    ['帰る', 'volitional', 'かえろう'], ['ある', 'nai', 'ない'], ['ある', 'nakatta', 'なかった'], ['ある', 'nakute', 'なくて'],
    ['ある', 'nakereba', 'なければ'], ['ある', 'masen', 'ありません'], ['言う', 'nai', 'いわない'], ['言う', 'passive', 'いわれる'],
    ['来る', 'nakatta', 'こなかった'], ['来る', 'ba', 'くれば'], ['貸す', 'causativePassive', 'かさせられる'], ['する', 'potential', 'できる'],
  ])('%s, %s: %s', (dict, form, kana) => {
    expect(conjugateVerb(verb(dict), form).kana).toBe(kana);
    if (dict !== '着る') expect(explainVerbForm(verb(dict), form).isException || form === 'masen').toBe(true);
  });

  it.each<[string, AdjForm, string]>([
    ['いい', 'pastNegative', 'よくなかった'], ['いい', 'te', 'よくて'], ['きれい', 'negative', 'きれいじゃない'],
    ['嫌い', 'te', 'きらいで'], ['可愛い', 'past', 'かわいかった'], ['有名', 'pastNegative', 'ゆうめいじゃなかった'],
  ])('%s, %s: %s', (dict, form, kana) => {
    expect(conjugateAdj(adj(dict), form).kana).toBe(kana);
    expect(explainAdjForm(adj(dict), form).isException).toBe(true);
  });

  it('erklärt jede Form mit Furigana und nennt nur bei Ausnahmen eine', () => {
    const texts = [
      ...CONJUGATION_VERBS.flatMap((v) => VERB_FORM_LABELS.map((f) => explainVerbForm(v, f.form).textDe)),
      ...CONJUGATION_ADJS.flatMap((a) => ADJ_FORM_LABELS.map((f) => explainAdjForm(a, f.form).textDe)),
      ...FORM_LESSONS.flatMap((l) => [
        l.summaryDe, l.tipDe, ...[...l.rules, ...l.exceptions].flatMap((r) => [r.labelDe, r.ruleDe, ...r.examples.flatMap(([base, result]) => [base, result])]),
        ...buildFormPractice(l).map((q) => q.explanationDe),
      ]),
    ];
    const bare = texts.filter((t) => parseRuby(t).some((s) => s.type === 'text' && /[\u4e00-\u9faf]|undefined/.test(s.value)));
    expect(bare).toEqual([]);
    expect(explainVerbForm(verb('飲む'), 'te')).toEqual({ textDe: 'u-Verb auf む: む → んで.', isException: false });
    expect(FORM_LESSONS.every((l) => l.exceptions.length > 0)).toBe(true);
  });
});

describe('Formen abfragen', () => {
  const questions = ids.flatMap((id) =>
    Array.from({ length: 150 }, (_, seed) =>
      buildFormQuestion(id, { level: seed % 2 ? 'all' : 'N5', stage: seed % 6 }, createRandom(seed)),
    ),
  );

  it('bietet vier verschiedene Antworten, nur eine davon ist richtig', () => {
    for (const q of questions) {
      const kana = q.choices.map((c) => c.kana);
      expect(new Set(kana).size, `${q.base.dict} ${q.form}: ${kana}`).toBe(4);
      expect(new Set(q.choices.map((c) => c.dict)).size).toBe(4);
      expect(q.choices.filter((c) => isWrittenFormCorrect(c.kana, acceptedForms(q))), `${q.base.dict} ${q.form}`).toEqual([q.answer]);
    }
  });

  it('bietet bei Ausnahmen immer den typischen Fehler an', () => {
    const te = questions.filter((q) => q.lesson === 'te' && ['帰る', '行く'].includes(q.base.dict));
    expect(te.length).toBeGreaterThan(5);
    for (const q of te) expect(q.choices.map((c) => c.kana)).toContain(q.base.dict === '帰る' ? 'かえて' : 'いいて');
  });

  it('fragt Ausnahmen etwa zur Hälfte ab und ab Stufe 2 schriftlich', () => {
    for (const id of ids) {
      const own = questions.filter((q) => q.lesson === id);
      const share = own.filter((q) => q.explanation.isException).length / own.length;
      expect(share, id).toBeGreaterThan(0.35);
      expect(share, id).toBeLessThan(0.7);
      expect(own.every((q, seed) => q.written === seed % 6 >= FORM_WRITING_STAGE)).toBe(true);
    }
  });

  it('nimmt Kanji, Kana, Romaji und gleichwertige Formen an', () => {
    const find = (dict: string, form: string) => {
      for (const id of ids) {
        for (let seed = 0; seed < 3000; seed += 1) {
          const q = buildFormQuestion(id, { level: 'all', stage: 3 }, createRandom(seed));
          if (q.base.dict === dict && q.form === form) return acceptedForms(q);
        }
      }
      throw new Error(`${dict} ${form}`);
    };
    const check = (dict: string, form: string, right: string[], wrong: string[]) => {
      const accepted = find(dict, form);
      for (const t of right) expect(isWrittenFormCorrect(t, accepted), t).toBe(true);
      for (const t of wrong) expect(isWrittenFormCorrect(t, accepted), t).toBe(false);
    };
    check('帰る', 'te', ['帰って', 'かえって', 'kaette'], ['かえて', '']);
    check('食べる', 'potential', ['たべられる', 'たべれる'], ['たべる']);
    check('飲む', 'causativePassive', ['のまされる', 'のませられる'], ['のませる']);
    check('静か', 'pastNegative', ['しずかじゃなかった', 'しずかではなかった', 'しずかじゃなかったです', 'しずかじゃありませんでした', 'しずかではありませんでした'], ['しずかくなかった']);
    check('静か', 'negative', ['静かじゃありません', '静かではない', '静かではないです'], ['静かない']);
    check('静か', 'past', ['静かでした'], []);
    check('高い', 'pastNegative', ['高くなかったです', '高くありませんでした'], ['高くない']);
    check('高い', 'negative', ['高くありません'], []);
  });
});

describe('Stufe und Wiederholung der Formen', () => {
  it('steigt höchstens eine Stufe am Tag und zählt die Antwort nicht doppelt', () => {
    const start = createDefaultState();
    const once = recordFormAnswer(start, 'te', true);
    const twice = recordFormAnswer(once, 'te', true);
    expect(once.progress[formIntroId('te')].mastery).toBe(1);
    expect(twice.progress[formIntroId('te')].mastery).toBe(1);
    expect(twice.totalAnswered).toBe(start.totalAnswered);
  });

  it('stellt fällige Formen nach vorn, die älteste zuerst', () => {
    const progress = {
      [formIntroId('masu')]: entry({}),
      [formIntroId('te')]: entry({ nextDueAt: '2026-12-25T00:00:00.000Z' }),
      [formIntroId('nai')]: entry({ nextDueAt: '2026-12-22T00:00:00.000Z' }),
    };
    const now = Date.parse('2026-12-31T12:00:00.000Z');
    expect(getReviewForms(new Set<FormId>(['masu', 'te', 'nai']), progress, 'all', now)).toEqual(['nai', 'te', 'masu']);
    expect(getReviewForms(new Set<FormId>(['te', 'ba']), progress, 'N5', now)).toEqual(['te']);
  });

  it('bringt fällige Formen in jede Tages-Session', () => {
    const input = { levelFilter: 'all' as const, grammarProgress: {}, vocabKnowledge: {}, readingProgress: {}, learnedForms: new Set<FormId>(['masu', 'te', 'nai']) };
    for (let seed = 0; seed < 20; seed += 1) {
      const extra = buildDailyExtras(input, 2, createRandom(seed)).find((e) => e.kind === 'conjugation')!;
      expect(extra.questions.map((q) => q.form)).toEqual(['masu', 'te', 'nai']);
      expect(new Set(extra.questions.map((q) => q.id)).size).toBe(3);
    }
  });
});
