import { describe, expect, it } from 'vitest';
import { EXERCISES, GRAMMAR_POINTS } from '../../data';
import { FORM_LESSONS } from '../../data/formLessons';
import { buildQuestion, getDrillForms } from '../../components/ConjugationDrillView';
import { evaluateJapaneseAnswer } from '../japaneseEvaluator';
import { acceptedPuzzleSentences } from '../puzzleOrder';
import { parseRuby, rubyToKana, stripRuby } from '../rubyParser';
import { buildGeneratedExercise, GENERATOR_BANK, generateExerciseForGrammar } from '../sentenceGenerator';
import { generateJapaneseListening, generateJapaneseReading } from '../practiceGenerators';
import { buildSession } from '../sessionEngine';
import { findVocabHints, wordMeaningsBySegment } from '../vocabHints';

const plain = (s: string) => stripRuby(s).replace(/[\s。、！？?!]/g, '');
const ALL = Object.entries(GENERATOR_BANK).flatMap(([id, point]) =>
  point.sentences.map((sentence) => ({ id, point, sentence })),
);

describe('generator sentence bank', () => {
  it('has at least six different sentences for every grammar point', () => {
    expect(Object.keys(GENERATOR_BANK).sort()).toEqual(GRAMMAR_POINTS.map((g) => g.id).sort());
    for (const [id, point] of Object.entries(GENERATOR_BANK)) {
      expect(new Set(point.sentences.map((s) => s.jp)).size, id).toBeGreaterThanOrEqual(6);
      expect(new Set(point.sentences.map((s) => s.de)).size, id).toBe(point.sentences.length);
    }
  });

  it('has a reading for every kanji', () => {
    const bad = ALL.flatMap(({ point, sentence }) => [
      sentence.jp,
      sentence.base ?? '',
      sentence.distractor ?? point.distractor,
      point.cue,
      point.use ?? '',
    ]).filter((text) => parseRuby(text).some((s) => s.type === 'text' && /[\u4e00-\u9faf]/.test(s.value)));
    expect(bad).toEqual([]);
  });

  it('accepts its own model answers and leaves no placeholder behind', () => {
    for (const { id, sentence } of ALL) {
      for (const type of ['cloze', 'translate'] as const) {
        const ex = buildGeneratedExercise(id, type, sentence, 1);
        if (ex.type !== 'cloze' && ex.type !== 'translate') throw new Error('type');
        for (const answer of [stripRuby(ex.displayAnswer), rubyToKana(ex.displayAnswer)]) {
          expect(
            evaluateJapaneseAnswer(answer, ex.acceptedAnswers, ex.acceptedKana).verdict,
            `${id}: ${answer}`,
          ).toBe('correct');
        }
        expect(ex.explanationDe, id).not.toMatch(/\{[abs]\}|undefined/);
        if (ex.type === 'translate') expect(ex.vocabHints.length, sentence.jp).toBeGreaterThan(0);
      }
    }
  });

  it('builds puzzles whose extra tile is not part of the sentence', () => {
    for (const { id, sentence } of ALL) {
      const ex = buildGeneratedExercise(id, 'puzzle', sentence, 1);
      if (ex.type !== 'puzzle') throw new Error('type');
      expect(ex.tokens.length, sentence.jp).toBeGreaterThanOrEqual(2);
      expect(ex.tokens.map(plain), sentence.jp).not.toContain(plain(ex.distractor ?? ''));
    }
  });

  it('shows every sentence once before one repeats', () => {
    const count = GENERATOR_BANK['n5-tai'].sentences.length;
    // Finish the round another test may have started.
    const prompts = Array.from({ length: count * 3 }, () => {
      const ex = generateExerciseForGrammar('n5-tai', 'cloze');
      return ex?.type === 'cloze' ? ex.promptDe : '';
    });
    for (const p of new Set(prompts)) {
      expect(prompts.filter((x) => x === p).length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('vocabulary hints', () => {
  it('names dictionary forms and tells similar verbs apart', () => {
    const words = (jp: string) => findVocabHints(jp).map((h) => h.jp);
    expect(words('窓[まど]を開[あ]けてください。')).toEqual(['窓 (まど)', '開ける (あける)']);
    expect(words('友達[ともだち]は来[こ]ないかもしれません。')).toEqual(['友達 (ともだち)', '来る (くる)']);
    expect(words('明日[あした]は働[はたら]かないつもりです。')).toEqual(['明日 (あした)', '働く (はたらく)']);
  });
});

describe('tap glossary', () => {
  it('uses the word in the sentence, not another word with the same reading', () => {
    const meanings = (jp: string) => Array.from(wordMeaningsBySegment(jp).values()).map((w) => w.jp);
    expect(meanings('音楽[おんがく]を聞[き]きます。')).toEqual(['音楽', '聞く']);
    expect(meanings('友達[ともだち]が来[き]ました。')).toEqual(['友達', '来る']);
    expect(meanings('お茶[ちゃ]を飲[の]みました。')).toContain('お茶');
    expect(meanings('ラーメン屋[や]さんへ行[い]きました。')).toEqual(expect.arrayContaining(['屋さん', '行く']));
  });
});

describe('puzzle word order', () => {
  it('accepts free phrases in any natural order', () => {
    expect(acceptedPuzzleSentences(['昨日[きのう]', '映画[えいが]を', '見[み]ました。'])).toEqual([
      '昨日映画を見ました。',
      '映画を昨日見ました。',
    ]);
    expect(acceptedPuzzleSentences(['バス', 'より', '電車[でんしゃ]のほうが', '速[はや]いです。'])).toContain(
      '電車のほうがバスより速いです。',
    );
  });

  it('keeps verb phrases, clauses and topics in place', () => {
    for (const tokens of [
      ['ここで', '休[やす]んで', 'もいいですか。'],
      ['パンを', '買[か]い', 'に', '行[い]きます。'],
      ['手[て]を', '洗[あら]って、', 'ごはんを', '食[た]べます。'],
      ['音楽[おんがく]を', '聞[き]く', 'のが', '好[す]きです。'],
      ['銀行[ぎんこう]は', '九時[くじ]', 'から', 'です。'],
    ]) {
      expect(acceptedPuzzleSentences(tokens)).toEqual([stripRuby(tokens.join(''))]);
    }
  });
});

describe('static exercises', () => {
  it('turn into the corrected sentence once the marked part is replaced', () => {
    for (const ex of EXERCISES) {
      if (ex.type !== 'fix') continue;
      const fixed = ex.segments.map((s, i) => (i === ex.errorIndex ? ex.acceptedFixes[0] : s)).join('');
      const same =
        plain(fixed) === plain(ex.correctedFullSentence) ||
        rubyToKana(plain(fixed)) === rubyToKana(ex.correctedFullSentence).replace(/[\s。、！？?!]/g, '');
      expect(same, `${ex.id}: ${fixed}`).toBe(true);
    }
  });
});

describe('conjugation drill', () => {
  const allForms = getDrillForms(new Set(FORM_LESSONS.map((l) => l.id)));

  it('only asks forms whose lesson is done', () => {
    expect(buildQuestion('all', 1, getDrillForms(new Set()))).toBeNull();
    for (let i = 0; i < 60; i += 1) {
      expect(buildQuestion('all', i, getDrillForms(new Set(['te'])))?.form).toBe('te');
    }
  });

  it('always offers four different choices including the answer', () => {
    for (let i = 0; i < 200; i += 1) {
      const q = buildQuestion((['all', 'N5', 'N4'] as const)[i % 3], i, allForms)!;
      expect(new Set(q.choices.map((c) => c.dict)).size).toBe(4);
      expect(q.choices.map((c) => c.dict)).toContain(q.answerDict);
    }
  });
});

describe('listening and reading generators', () => {
  const seeds = Array.from({ length: 600 }, (_, i) => i);

  it('offer distinct choices that contain the answer', () => {
    for (const level of ['N5', 'N4'] as const) {
      for (const s of seeds) {
        const listening = generateJapaneseListening(level, s);
        const questions = [listening, ...generateJapaneseReading(level, s).questions];
        for (const q of questions) {
          expect(new Set(q.choices).size, q.questionDe).toBe(q.choices.length);
          expect(q.choices, q.questionDe).toContain(q.answer);
        }
      }
    }
  });

  it('vary the right answer of every kind of question', () => {
    const answers = new Map<string, Set<string>>();
    const texts = new Set<string>();
    for (const level of ['N5', 'N4'] as const) {
      for (const s of seeds) {
        const reading = generateJapaneseReading(level, s);
        texts.add(reading.textJp);
        for (const q of [generateJapaneseListening(level, s), ...reading.questions]) {
          answers.set(q.questionDe, (answers.get(q.questionDe) ?? new Set()).add(q.answer));
        }
      }
    }
    for (const [text, found] of answers) expect(found.size, text).toBeGreaterThanOrEqual(2);
    expect(texts.size).toBeGreaterThan(100);
  });
});

describe('generated sessions', () => {
  it('use gap, puzzle and translation tasks without repeating a sentence', () => {
    const sessions = Array.from({ length: 20 }, () =>
      buildSession({ mode: 'endless', levelFilter: 'all', count: 12 }, {}),
    );
    const types = new Set(sessions.flat().map((ex) => ex.type));
    expect([...types].sort()).toEqual(['cloze', 'puzzle', 'translate']);
    for (const session of sessions) {
      const prompts = session.map((ex) => ('promptDe' in ex ? ex.promptDe : ex.id));
      expect(new Set(prompts).size).toBe(prompts.length);
    }
  });
});
