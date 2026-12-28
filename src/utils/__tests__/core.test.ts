import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EXERCISES, GRAMMAR_BY_ID, GRAMMAR_POINTS } from '../../data';
import { evaluateJapaneseAnswer } from '../japaneseEvaluator';
import { convertRomajiToHiragana, finalizeRomaji } from '../romajiToKana';
import { parseRuby, rubyToKana, stripRuby } from '../rubyParser';
import { buildSession, isGrammarDue } from '../sessionEngine';

describe('romajiToKana', () => {
  it('converts Hepburn & Kunrei syllables, digraphs, small tsu, and n', () => {
    expect(convertRomajiToHiragana('tabetai')).toBe('たべたい');
    expect(convertRomajiToHiragana('shashin')).toBe('しゃしn');
    expect(finalizeRomaji('shashin')).toBe('しゃしん');
    expect(convertRomajiToHiragana('matte')).toBe('まって');
    expect(convertRomajiToHiragana('kocchi')).toBe('こっち');
    expect(convertRomajiToHiragana('benkyou')).toBe('べんきょう');
    expect(convertRomajiToHiragana('nihonn')).toBe('にほん');
  });
});

describe('rubyParser', () => {
  it('parses inline ruby brackets accurately', () => {
    const segs = parseRuby('食[た]べてもいい');
    expect(segs[0]).toEqual({ type: 'ruby', base: '食', rt: 'た' });
    expect(segs[1]).toEqual({ type: 'text', value: 'べてもいい' });
    expect(stripRuby('食[た]べてもいい')).toBe('食べてもいい');
    expect(rubyToKana('食[た]べてもいい')).toBe('たべてもいい');
  });
});

describe('japaneseEvaluator', () => {
  it('accepts Kanji, Hiragana, Romaji, and optional leading pronoun', () => {
    expect(
      evaluateJapaneseAnswer('食べてもいい', ['食べてもいい'], ['たべてもいい']).verdict,
    ).toBe('correct');
    expect(
      evaluateJapaneseAnswer('tabetemoi', ['食べてもいい'], ['たべてもいい']).verdict,
    ).toBe('close');
    expect(
      evaluateJapaneseAnswer('tabetemoii', ['食べてもいい'], ['たべてもいい']).verdict,
    ).toBe('correct');
    expect(
      evaluateJapaneseAnswer('音楽が好きです', ['私は音楽が好きです'], ['わたしはおんがくがすきです']).verdict,
    ).toBe('correct');
    expect(
      evaluateJapaneseAnswer('猫は部屋にいます', ['部屋にいます'], ['へやにいます']).verdict,
    ).toBe('correct');
    expect(
      evaluateJapaneseAnswer('neko ha heya ni imasu', ['部屋にいます'], ['へやにいます']).verdict,
    ).toBe('correct');
    expect(
      evaluateJapaneseAnswer('猫はいます', ['猫がいます'], ['ねこがいます']).verdict,
    ).not.toBe('correct');
    expect(
      evaluateJapaneseAnswer('猫は', ['は'], ['は']).verdict,
    ).not.toBe('correct');
  });
});

describe('curriculum integrity', () => {
  it('has 119 grammar points (52 N5 + 67 N4) and 476 valid exercises across all 5 types', () => {
    const n5 = GRAMMAR_POINTS.filter((g) => g.level === 'N5');
    const n4 = GRAMMAR_POINTS.filter((g) => g.level === 'N4');
    expect(n5.length).toBe(52);
    expect(n4.length).toBe(67);
    expect(EXERCISES.length).toBe(476);
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(476);

    const types = new Set(EXERCISES.map((e) => e.type));
    expect(types.has('cloze')).toBe(true);
    expect(types.has('translate')).toBe(true);
    expect(types.has('puzzle')).toBe(true);
    expect(types.has('fix')).toBe(true);
    expect(types.has('dialogue')).toBe(true);

    for (const ex of EXERCISES) {
      expect(GRAMMAR_BY_ID.has(ex.grammarId)).toBe(true);
      if (ex.type === 'fix') {
        expect(ex.errorIndex).toBeGreaterThanOrEqual(0);
        expect(ex.errorIndex).toBeLessThan(ex.segments.length);
        expect(ex.acceptedFixes.length).toBeGreaterThan(0);
      } else if (ex.type === 'puzzle') {
        expect(ex.tokens.length).toBeGreaterThanOrEqual(2);
      } else {
        expect(ex.acceptedAnswers.length).toBeGreaterThan(0);
        expect(ex.acceptedKana.length).toBeGreaterThan(0);
      }
    }
  });
});

import { resolveKanjiToken } from '../knownKanjiSync';

describe('resolveKanjiToken', () => {
  const learned = new Set(['日', '本', '語', '私']);

  it('hides furigana when all kanji in token are learned', () => {
    expect(resolveKanjiToken('日本語', 'にほんご', learned, 'furigana', false)).toEqual({
      display: 'known_kanji',
      base: '日本語',
      reading: 'にほんご',
    });
  });

  it('shows furigana or hiragana when at least one kanji is unknown', () => {
    expect(resolveKanjiToken('勉強', 'べんきょう', learned, 'furigana', false)).toEqual({
      display: 'ruby',
      base: '勉強',
      reading: 'べんきょう',
    });
    expect(resolveKanjiToken('勉強', 'べんきょう', learned, 'hiragana', false)).toEqual({
      display: 'hiragana',
      text: 'べんきょう',
      originalKanji: '勉強',
    });
    expect(resolveKanjiToken('日本語', 'にほんご', learned, 'all_furigana', false)).toEqual({
      display: 'ruby',
      base: '日本語',
      reading: 'にほんご',
    });
    expect(resolveKanjiToken('日本語', 'にほんご', learned, 'furigana', true)).toEqual({
      display: 'ruby',
      base: '日本語',
      reading: 'にほんご',
    });
  });
});

describe('sessionEngine', () => {
  it('builds varied sessions respecting level filter', () => {
    const session = buildSession({ mode: 'daily', levelFilter: 'N5', count: 8 }, {});
    expect(session.length).toBe(8);
    for (const ex of session) {
      expect(GRAMMAR_BY_ID.get(ex.grammarId)?.level).toBe('N5');
    }
  });

  it('starts daily sessions in logical N5 curriculum order on empty progress', () => {
    const session = buildSession({ mode: 'daily', levelFilter: 'all', count: 5 }, {});
    expect(session.map((ex) => GRAMMAR_BY_ID.get(ex.grammarId)?.level)).toEqual([
      'N5',
      'N5',
      'N5',
      'N5',
      'N5',
    ]);
    expect(session.map((ex) => ex.grammarId)).toEqual([
      'n5-desu-janai',
      'n5-ka-question',
      'n5-no-possession',
      'n5-mo',
      'n5-ko-so-a-do',
    ]);
    expect(GRAMMAR_POINTS.length).toBe(119);
    expect(GRAMMAR_POINTS.slice(0, 52).every((g) => g.level === 'N5')).toBe(true);
    expect(GRAMMAR_POINTS.slice(52).every((g) => g.level === 'N4')).toBe(true);
  });
});

import { createDefaultState } from '../storage';
import { cleanTextForTts } from '../tts';

describe('tts', () => {
  it('strips inline ruby, blanks, tildes, and slashes for Japanese TTS', () => {
    expect(cleanTextForTts('私[わたし]は学生[がくせい]です。')).toBe('私は学生です。');
    expect(cleanTextForTts('誰[だれ]＿＿＿来[き]ますか。')).toBe('誰 来ますか。');
    expect(cleanTextForTts('〜つもり / 〜予定')).toBe('つもり、予定');
  });

  it('defaults TTS settings to normal speed and autoSpeak enabled', () => {
    const state = createDefaultState();
    expect(state.settings.ttsSpeed).toBe('normal');
    expect(state.settings.autoSpeak).toBe(true);
    expect(state.seenIntroIds).toEqual([]);
  });
});

describe('ruby alignment & SRS ordering', () => {
  it('wraps only the Kanji cluster in ruby, not preceding kana', () => {
    expect(parseRuby('このラーメンを食[た]べる')).toEqual([
      { type: 'text', value: 'このラーメンを' },
      { type: 'ruby', base: '食', rt: 'た' },
      { type: 'text', value: 'べる' },
    ]);
    expect(rubyToKana('このラーメンを食[た]べる')).toBe('このラーメンをたべる');
  });

  it('places SRS-due grammar points strictly before fresh ones', () => {
    const overdue = {
      mastery: 1,
      correctCount: 1,
      wrongCount: 0,
      streak: 1,
      lastPracticedAt: new Date(Date.now() - 86_400_000 * 3).toISOString(),
      nextDueAt: new Date(Date.now() - 86_400_000).toISOString(),
    };
    const session = buildSession({ mode: 'daily', levelFilter: 'N5', count: 5 }, { 'n5-wa-ga': overdue });
    expect(session[0].grammarId).toBe('n5-wa-ga');
  });
});

describe('Tages-Session: Fälliges zuerst', () => {
  // Mittags, damit der Test unabhängig von Uhrzeit und Reset-Stunde ist.
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 28, 12));
  });
  afterEach(() => vi.useRealTimers());

  const entry = (practiced: Date, due: Date, extra = {}) => ({
    mastery: 2,
    correctCount: 2,
    wrongCount: 0,
    streak: 2,
    lastPracticedAt: practiced.toISOString(),
    nextDueAt: due.toISOString(),
    ...extra,
  });

  it('zieht vor, was erst im Lauf des Tages fällig wird', () => {
    const p = entry(new Date(2026, 11, 27, 20), new Date(2026, 11, 28, 20));
    expect(isGrammarDue(p)).toBe(true);
    // Nach Mitternacht, aber vor der Reset-Zeit (3 Uhr), zählt noch zum selben Lerntag.
    expect(isGrammarDue({ ...p, nextDueAt: new Date(2026, 11, 29, 2).toISOString() })).toBe(true);
    expect(isGrammarDue({ ...p, nextDueAt: new Date(2026, 11, 29, 4).toISOString() })).toBe(false);
    const session = buildSession({ mode: 'daily', levelFilter: 'all', count: 5 }, { 'n5-tai': p });
    expect(session[0].grammarId).toBe('n5-tai');
  });

  it('wiederholt heute schon Geübtes nicht vor der Zeit', () => {
    expect(isGrammarDue(entry(new Date(2026, 11, 28, 10), new Date(2026, 11, 28, 22)))).toBe(false);
  });

  it('stellt Fälliges vor Schwieriges, das noch nicht fällig ist', () => {
    const yesterday = new Date(2026, 11, 27, 12);
    const ids = GRAMMAR_POINTS.filter((g) => g.level === 'N5').map((g) => g.id);
    const due = ids.slice(0, 4);
    const weak = ids.slice(4, 8);
    const progress = Object.fromEntries([
      ...due.map((id) => [id, entry(yesterday, yesterday)]),
      ...weak.map((id) => [id, entry(new Date(), new Date(2026, 11, 29, 12), { mastery: 1, wrongCount: 2 })]),
    ]);
    for (let i = 0; i < 20; i += 1) {
      const order = buildSession({ mode: 'daily', levelFilter: 'N5', count: 10 }, progress).map((ex) => ex.grammarId);
      expect(order.slice(0, 4).sort()).toEqual([...due].sort());
      expect(order.slice(4, 8).sort()).toEqual([...weak].sort());
    }
  });
});
