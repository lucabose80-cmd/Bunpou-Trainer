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
