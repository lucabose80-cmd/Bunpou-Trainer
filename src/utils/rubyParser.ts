export type RubySegment =
  | { type: 'ruby'; base: string; rt: string }
  | { type: 'text'; value: string };

const RUBY_PATTERN = /([\u4e00-\u9faf\u3400-\u4dbf々ヶ〆]+)\[([^\]]+)\]/g;

/**
 * Parses inline furigana notation like "食[た]べてもいい" into structured ruby segments.
 */
export function parseRuby(input: string): RubySegment[] {
  if (!input) return [];
  const segments: RubySegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(RUBY_PATTERN)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, matchIndex) });
    }
    segments.push({ type: 'ruby', base: match[1], rt: match[2] });
    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}

/**
 * Removes furigana readings, keeping Kanji/base text: "食[た]べる" -> "食べる".
 */
export function stripRuby(input: string): string {
  return input.replace(RUBY_PATTERN, '$1');
}

/**
 * Replaces kanji with their furigana reading: "食[た]べる" -> "たべる".
 */
export function rubyToKana(input: string): string {
  return input.replace(RUBY_PATTERN, '$2');
}

/** Faster than this nobody reads Japanese; native readers reach about 600. */
export const MAX_CHARS_PER_MINUTE = 1000;

/** Characters to read, without furigana, spaces and punctuation. */
export function countJapaneseChars(input: string): number {
  return stripRuby(input).replace(/[\s\p{P}]/gu, '').length;
}

const KANJI_RUN = /([\u4e00-\u9faf\u3400-\u4dbf々ヶ〆]+)/;

/**
 * Puts the reading of a word above its kanji: ("好き", "すき") -> "好[す]き".
 * Returns the reading alone if it does not fit the word.
 */
export function annotateReading(word: string, reading: string): string {
  if (!KANJI_RUN.test(word)) return word;
  // Splitting at a group leaves the kanji at the odd positions.
  const parts = word.split(KANJI_RUN);
  const kana = parts.map((part, i) => (i % 2 ? '(.+?)' : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('〜', '〜?')));
  const match = reading.match(new RegExp(`^${kana.join('')}$`, 'u'));
  if (!match) return reading;
  return parts.map((part, i) => (i % 2 ? `${part}[${match[(i + 1) / 2]}]` : part)).join('');
}

/** Word hints are written as "好き (すき)"; this gives them the notation of all other texts. */
export function hintToRuby(hint: string): string {
  const match = hint.match(/^(.+?)\s*[(（](.+?)[)）]$/);
  return match ? annotateReading(match[1], match[2]) : hint;
}
