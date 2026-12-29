import { describe, expect, it } from 'vitest';
import { GRAMMAR_POINTS } from '../../data';
import { conjugateAdj, conjugateVerb } from '../japaneseConjugator';
import { evaluateJapaneseAnswer } from '../japaneseEvaluator';
import { generateExerciseForGrammar } from '../sentenceGenerator';
import {
  isVocabKnown,
  getProvenVocab,
  partitionVocabHints,
  recordVocabLookup,
  recordVocabUnassistedExposure,
  setVocabKnownManual,
} from '../vocabKnowledge';

describe('japaneseConjugator', () => {
  it('handles Ichidan, Godan, iku exception, suru, and kuru accurately', () => {
    expect(conjugateVerb({ dict: '食べる', kana: 'たべる', ruby: '食[た]べる', verbClass: 'ichidan' }, 'te').dict).toBe('食べて');
    expect(conjugateVerb({ dict: '読む', kana: 'よむ', ruby: '読[よ]む', verbClass: 'godan' }, 'te').dict).toBe('読んで');
    expect(conjugateVerb({ dict: '行く', kana: 'いく', ruby: '行[い]く', verbClass: 'godan' }, 'te').dict).toBe('行って');
    expect(conjugateVerb({ dict: '勉強する', kana: 'べんきょうする', ruby: '勉強[べんきょう]する', verbClass: 'suru' }, 'potential').dict).toBe('勉強できる');
    expect(conjugateVerb({ dict: '来る', kana: 'くる', ruby: '来[く]る', verbClass: 'kuru' }, 'nai').ruby).toBe('来[こ]ない');
    expect(conjugateVerb({ dict: '来る', kana: 'くる', ruby: '来[く]る', verbClass: 'kuru' }, 'masu').ruby).toBe('来[き]ます');
  });

  it('handles i, na, and irregular ii adjectives accurately', () => {
    expect(conjugateAdj({ dict: '高い', kana: 'たかい', ruby: '高[たか]い', adjClass: 'i' }, 'negative').dict).toBe('高くない');
    expect(conjugateAdj({ dict: '静か', kana: 'しずか', ruby: '静[しず]か', adjClass: 'na' }, 'noni').dict).toBe('静かなのに');
    expect(conjugateAdj({ dict: 'いい', kana: 'いい', ruby: 'いい', adjClass: 'i' }, 'sou').dict).toBe('よさそう');
    expect(conjugateAdj({ dict: 'いい', kana: 'いい', ruby: 'いい', adjClass: 'i' }, 'past').dict).toBe('よかった');
  });
});

describe('sentenceGenerator', () => {
  it('generates valid self-consistent exercises for all 40 N5 & N4 grammar points', () => {
    for (const gp of GRAMMAR_POINTS) {
      const ex = generateExerciseForGrammar(gp.id);
      expect(ex, `Missing generator for ${gp.id}`).not.toBeNull();
      expect(ex!.isGenerated).toBe(true);
      if (ex!.type === 'cloze' || ex!.type === 'translate' || ex!.type === 'dialogue') {
        expect(ex!.acceptedAnswers.length).toBeGreaterThan(0);
        expect(
          evaluateJapaneseAnswer(ex!.acceptedAnswers[0], ex!.acceptedAnswers, ex!.acceptedKana).verdict,
        ).toBe('correct');
      } else if (ex!.type === 'puzzle') {
        expect(ex!.tokens.length).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe('vocabKnowledge', () => {
  it('auto-promotes after 3 unassisted exposures and resets on lookup', () => {
    let map = {};
    map = recordVocabUnassistedExposure(map, ['写真 (しゃしん)']);
    expect(isVocabKnown(map, '写真')).toBe(false);
    map = recordVocabUnassistedExposure(map, ['写真 (しゃしん)']);
    map = recordVocabUnassistedExposure(map, ['写真 (しゃしん)']);
    expect(isVocabKnown(map, '写真')).toBe(true);

    map = recordVocabLookup(map, '写真');
    expect(isVocabKnown(map, '写真')).toBe(false);

    map = recordVocabUnassistedExposure(map, ['写真']);
    map = recordVocabUnassistedExposure(map, ['写真']);
    expect(isVocabKnown(map, '写真')).toBe(false);
    map = recordVocabUnassistedExposure(map, ['写真']);
    expect(isVocabKnown(map, '写真')).toBe(true);

    map = setVocabKnownManual(map, '写真', true);
    expect(isVocabKnown(map, '写真')).toBe(true);

    const hints = [
      { jp: '写真 (しゃしん)', de: 'Foto' },
      { jp: '音楽 (おんがく)', de: 'Musik' },
    ];
    expect(partitionVocabHints(hints, map, 'dynamic').visible).toHaveLength(1);
    expect(partitionVocabHints(hints, map, 'dynamic').hiddenKnown).toHaveLength(1);
    expect(partitionVocabHints(hints, map, 'always').visible).toHaveLength(2);
    expect(partitionVocabHints(hints, map, 'off').visible).toHaveLength(0);
  });

  it('counts a word only when it was answered correctly without its meaning on screen', () => {
    const hints = [{ jp: '電車', de: 'Zug' }, { jp: '駅', de: 'Bahnhof' }];
    const none = new Set<string>();
    expect(getProvenVocab(hints, {}, 'dynamic', true, none)).toEqual([]);
    expect(getProvenVocab(hints, {}, 'always', true, none)).toEqual([]);
    expect(getProvenVocab(hints, {}, 'off', true, none)).toEqual(['電車', '駅']);
    expect(getProvenVocab(hints, {}, 'off', false, none)).toEqual([]);
    expect(getProvenVocab(hints, {}, 'off', true, new Set(['駅']))).toEqual(['電車']);
  });
});

import { EXERCISES } from '../../data';
import { buildSession } from '../sessionEngine';

describe('semantic safety & 100% generator takeover', () => {
  it('never generates absurd combos like wanting to forget a wallet', () => {
    const forbiddenForAccidental = ['n5-tai', 'n5-tsumori', 'n4-te-oku', 'n4-te-miru', 'n4-volitional'];
    for (const gid of forbiddenForAccidental) {
      for (let i = 0; i < 40; i += 1) {
        const ex = generateExerciseForGrammar(gid);
        expect(ex).not.toBeNull();
        const text = JSON.stringify(ex);
        expect(text).not.toContain('財布');
        expect(text).not.toContain('なくす');
      }
    }
  });

  it('takes over 100% once all static exercises are completed', () => {
    const allStaticIds = EXERCISES.map((e) => e.id);
    const session = buildSession({ mode: 'daily', levelFilter: 'all', count: 8 }, {}, [], allStaticIds);
    expect(session.length).toBe(8);
    expect(session.every((ex) => ex.isGenerated === true)).toBe(true);
  });
});
