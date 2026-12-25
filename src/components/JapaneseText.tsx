import { createContext, useContext, useState } from 'react';
import { UnknownKanjiMode } from '../types/grammar';
import { resolveKanjiToken } from '../utils/knownKanjiSync';
import { parseRuby } from '../utils/rubyParser';

export interface KnownKanjiContextValue {
  knownKanjiSet: Set<string>;
  unknownKanjiMode: UnknownKanjiMode;
  forceRevealAll: boolean;
}

export const KnownKanjiContext = createContext<KnownKanjiContextValue>({
  knownKanjiSet: new Set<string>(),
  unknownKanjiMode: 'furigana',
  forceRevealAll: false,
});

interface JapaneseTextProps {
  text: string;
  showFurigana?: boolean;
  className?: string;
}

function KnownKanjiToken({ base, reading }: { base: string; reading: string }) {
  const [peekOpen, setPeekOpen] = useState(false);

  return (
    <span className="kanji-known-wrap">
      <button
        type="button"
        className="kanji-known-btn"
        onClick={() => setPeekOpen((v) => !v)}
        onBlur={() => setPeekOpen(false)}
        aria-label={`${base} – Lesung anzeigen`}
        aria-expanded={peekOpen}
      >
        {base}
      </button>
      {peekOpen && (
        <span className="kanji-peek-popover" role="tooltip">
          {reading}
        </span>
      )}
    </span>
  );
}

/**
 * Renders Japanese text with inline `漢字[かんじ]` notation using the shared knownKanjiSet:
 * - Learned Kanji: rendered cleanly without Furigana, tap-to-peek reading tooltip.
 * - Unlearned Kanji: rendered as Furigana (<ruby>) or pure Hiragana depending on user setting.
 */
export function JapaneseText({ text, showFurigana, className }: JapaneseTextProps) {
  const ctx = useContext(KnownKanjiContext);
  const segments = parseRuby(text);
  const effectiveForceReveal = showFurigana === false ? false : ctx.forceRevealAll;
  const effectiveMode: UnknownKanjiMode =
    showFurigana === false && ctx.unknownKanjiMode === 'all_furigana'
      ? 'furigana'
      : ctx.unknownKanjiMode;

  return (
    <span className={className ? `jp-text ${className}` : 'jp-text'}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <span key={idx}>{seg.value}</span>;
        }
        const resolved = resolveKanjiToken(
          seg.base,
          seg.rt,
          ctx.knownKanjiSet,
          effectiveMode,
          effectiveForceReveal,
        );
        if (resolved.display === 'plain') {
          return <span key={idx}>{resolved.text}</span>;
        }
        if (resolved.display === 'known_kanji') {
          return <KnownKanjiToken key={idx} base={resolved.base} reading={resolved.reading} />;
        }
        if (resolved.display === 'hiragana') {
          return (
            <span key={idx} title={resolved.originalKanji} className="kanji-hiragana-fallback">
              {resolved.text}
            </span>
          );
        }
        return (
          <ruby key={idx}>
            {resolved.base}
            <rp>(</rp>
            <rt>{resolved.reading}</rt>
            <rp>)</rp>
          </ruby>
        );
      })}
    </span>
  );
}
