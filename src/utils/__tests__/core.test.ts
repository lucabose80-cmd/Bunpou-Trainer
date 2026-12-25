import { describe, expect, it } from 'vitest';
import { EXERCISES, GRAMMAR_BY_ID, GRAMMAR_POINTS } from '../../data';
import { evaluateJapaneseAnswer } from '../japaneseEvaluator';
import { convertRomajiToHiragana, finalizeRomaji } from '../romajiToKana';
import { parseRuby, rubyToKana, stripRuby } from '../rubyParser';
import { buildSession } from '../sessionEngine';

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
  });
});

describe('curriculum integrity', () => {
  it('has 40 grammar points (20 N5 + 20 N4) and 160 valid exercises across all 5 types', () => {
    const n5 = GRAMMAR_POINTS.filter((g) => g.level === 'N5');
    const n4 = GRAMMAR_POINTS.filter((g) => g.level === 'N4');
    expect(n5.length).toBe(20);
    expect(n4.length).toBe(20);
    expect(EXERCISES.length).toBe(160);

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

describe('sessionEngine', () => {
  it('builds varied sessions respecting level filter', () => {
    const session = buildSession({ mode: 'daily', levelFilter: 'N5', count: 8 }, {});
    expect(session.length).toBe(8);
    for (const ex of session) {
      expect(GRAMMAR_BY_ID.get(ex.grammarId)?.level).toBe('N5');
    }
  });
});
