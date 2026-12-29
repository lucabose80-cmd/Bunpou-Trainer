import { GENERATOR_EXTRA_VOCAB } from '../data/generatorVocab';
import { FULL_VOCAB_LIST, VOCAB_DICTIONARY } from '../data/vocabBank';
import { VocabHint } from '../types/grammar';
import { parseRuby, rubyToKana, stripRuby } from './rubyParser';
import { extractVocabKeysFromJapaneseText, normalizeVocabKey } from './vocabKnowledge';

const KANJI = /[\u4e00-\u9faf々]/;
/** Grammar patterns that also stand in the word lists; as a hint they would give the answer away. */
const GRAMMAR_WORDS = new Set(['つもり', 'ください', 'なさる', 'くださる', 'いただく', 'みたい', 'そうだ', 'ようだ', 'できる', 'ばかり']);
/** Endings that change when a verb or an い-adjective is conjugated. */
const INFLECTED = /[うくぐすつぬぶむるい]$/;

interface Entry {
  jp: string;
  reading: string;
  de: string;
  /** Invariable part in both spellings; both must match to tell 開く (あく) from 開ける. */
  stem: string;
  stemReading: string;
}

function toEntry(item: { jp: string; reading: string; de: string }): Entry {
  const isSuru = item.jp.endsWith('する') && item.jp.length > 2;
  const cut = isSuru ? 2 : KANJI.test(item.jp) && INFLECTED.test(item.jp) ? 1 : 0;
  return {
    ...item,
    stem: item.jp.slice(0, item.jp.length - cut),
    stemReading: item.reading.slice(0, item.reading.length - cut),
  };
}

const ENTRIES: Entry[] = [...GENERATOR_EXTRA_VOCAB, ...VOCAB_DICTIONARY]
  .map(toEntry)
  // Short kana words match by accident inside other words.
  .filter((e) => !GRAMMAR_WORDS.has(e.jp) && (KANJI.test(e.jp) ? !/^[お]?$/.test(e.stem) : e.jp.length >= 3))
  .sort((a, b) => b.stem.length - a.stem.length || a.jp.length - b.jp.length);

export interface WordMeaning {
  jp: string;
  reading: string;
  de: string;
}

/** Finds the dictionary words of a sentence in ruby notation, longest match first. */
export function findVocabHints(ruby: string): VocabHint[] {
  const hints: VocabHint[] = [];
  for (const { word } of findWords(ruby)) {
    if (hints.some((h) => h.de === word.de)) continue;
    hints.push({ jp: KANJI.test(word.jp) ? `${word.jp} (${word.reading})` : word.jp, de: word.de });
  }
  return hints;
}

const LISTED_WORDS = new Set(FULL_VOCAB_LIST.map((v) => normalizeVocabKey(v.jp)));

/**
 * Words that count as read when nobody looked them up. Includes conjugated words like 起きます (起きる):
 * a tap on them looks up 起きる, so leaving them alone has to count for 起きる as well.
 */
export function extractReadVocabKeys(ruby: string): string[] {
  const tapped = findWords(ruby).map(({ word }) => normalizeVocabKey(word.jp));
  return [...new Set([...extractVocabKeysFromJapaneseText(ruby), ...tapped.filter((key) => LISTED_WORDS.has(key))])];
}

const wordsBySegment = new Map<string, Map<number, WordMeaning>>();

/** Dictionary word behind each segment of `parseRuby(ruby)`, found from the surrounding text. */
export function wordMeaningsBySegment(ruby: string): Map<number, WordMeaning> {
  let result = wordsBySegment.get(ruby);
  if (!result) {
    result = new Map();
    for (const { word, segments } of findWords(ruby)) {
      for (const index of segments) if (!result.has(index)) result.set(index, word);
    }
    wordsBySegment.set(ruby, result);
  }
  return result;
}

function findWords(ruby: string): { word: WordMeaning; segments: number[] }[] {
  const segments = parseRuby(ruby);
  const found: { word: WordMeaning; segments: number[] }[] = [];

  let i = 0;
  let offset = 0;
  while (i < segments.length) {
    const seg = segments[i];
    const value = seg.type === 'ruby' ? seg.base : seg.value;
    // Words start at a kanji segment (or its leading お) or anywhere in a kana segment.
    const restRuby =
      (seg.type === 'ruby' ? `${seg.base}[${seg.rt}]` : value.slice(offset)) +
      segments
        .slice(i + 1)
        .map((s) => (s.type === 'ruby' ? `${s.base}[${s.rt}]` : s.value))
        .join('');
    const plain = stripRuby(restRuby);
    const kana = rubyToKana(restRuby);
    const hit = ENTRIES.find(
      (e) =>
        plain.startsWith(e.stem) &&
        // 行かない|つもり is not いつも.
        !(e.jp === 'いつも' && plain.startsWith('いつもり')) &&
        (!KANJI.test(e.jp) || kana.startsWith(e.stemReading) || (e.jp === '来る' && /^[きこ]/.test(kana))) &&
        (e.stem === e.jp || isInflection(e, plain.slice(e.stem.length))),
    );
    if (!hit) {
      if (seg.type === 'ruby' || offset + 1 >= value.length) {
        i += 1;
        offset = 0;
      } else {
        offset += 1;
      }
      continue;
    }
    const covered: number[] = [];
    found.push({ word: hit, segments: covered });
    let toSkip = hit.stem.length;
    while (toSkip > 0 && i < segments.length) {
      const cur = segments[i];
      covered.push(i);
      const len = cur.type === 'ruby' ? cur.base.length : cur.value.length - offset;
      if (cur.type === 'ruby' || toSkip >= len) {
        toSkip -= len;
        i += 1;
        offset = 0;
      } else {
        offset += toSkip;
        toSkip = 0;
      }
    }
  }
  return found;
}

/** Is the text after the stem a possible ending of this verb or adjective? */
function isInflection(entry: Entry, rest: string): boolean {
  if (entry.jp.endsWith('する')) return /^(する|し|さ|せ|でき)/.test(rest);
  const endings: Record<string, RegExp> = {
    う: /^[わいうえおっ]/,
    く: /^[かきくけこいっ]/,
    ぐ: /^[がぎぐげごい]/,
    す: /^[さしすせそ]/,
    つ: /^[たちつてとっ]/,
    ぬ: /^[なにぬねのん]/,
    ぶ: /^[ばびぶべぼん]/,
    む: /^[まみむめもん]/,
    る: /^[らりるれろっ]|^(た|て|ま|な|よ|ら|さ|す|に|そ|や|が|ば|ず)/,
    い: /^(い|く|か|け|そ|す|さ)/,
  };
  return endings[entry.jp.slice(-1)]?.test(rest) ?? false;
}
