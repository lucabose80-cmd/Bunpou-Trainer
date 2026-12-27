import { createContext, useContext, useState } from 'react';
import { UnknownKanjiMode, VocabProgress } from '../types/grammar';
import { resolveKanjiToken } from '../utils/knownKanjiSync';
import { parseRuby } from '../utils/rubyParser';
import { WordMeaning, wordMeaningsBySegment } from '../utils/vocabHints';
import { isVocabKnown } from '../utils/vocabKnowledge';

export interface KnownKanjiContextValue {
  knownKanjiSet: Set<string>;
  unknownKanjiMode: UnknownKanjiMode;
  forceRevealAll: boolean;
  vocabKnowledge?: Record<string, VocabProgress>;
  onVocabLookup?: (key: string) => void;
  onToggleVocabKnown?: (key: string, known: boolean) => void;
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
  interactive?: boolean;
}

function InteractiveKanjiToken({
  base,
  reading,
  displayMode,
  meaning,
}: {
  base: string;
  reading: string;
  displayMode: 'known_kanji' | 'ruby';
  meaning?: WordMeaning;
}) {
  const ctx = useContext(KnownKanjiContext);
  const [peekOpen, setPeekOpen] = useState(false);
  const vocabKey = meaning?.jp ?? base;
  const known = ctx.vocabKnowledge ? isVocabKnown(ctx.vocabKnowledge, vocabKey) : false;

  const handleTap = () => {
    const next = !peekOpen;
    setPeekOpen(next);
    if (next && ctx.onVocabLookup) {
      ctx.onVocabLookup(vocabKey);
    }
  };

  return (
    <span className="kanji-known-wrap">
      <button
        type="button"
        className={`kanji-known-btn ${displayMode === 'ruby' ? 'kanji-ruby-btn' : ''}`}
        onClick={handleTap}
        onBlur={() => {
          setTimeout(() => setPeekOpen(false), 120);
        }}
        aria-label={`${base} – Lesung & Bedeutung anzeigen`}
        aria-expanded={peekOpen}
      >
        {displayMode === 'ruby' ? (
          <ruby>
            {base}
            <rp>(</rp>
            <rt>{reading}</rt>
            <rp>)</rp>
          </ruby>
        ) : (
          base
        )}
      </button>
      {peekOpen && (
        <span className="kanji-peek-popover" role="tooltip" ref={keepInViewport}>
          <span>{reading}</span>
          {meaning && <span className="peek-de"> · {meaning.de}</span>}
          {ctx.onToggleVocabKnown && (
            <span
              role="button"
              tabIndex={0}
              className="peek-toggle"
              onMouseDown={(e) => {
                e.preventDefault();
                ctx.onToggleVocabKnown?.(vocabKey, !known);
              }}
            >
              {known ? ' ✓' : ' +'}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

/** Moves the popover sideways when a word sits at the edge of the screen. */
function keepInViewport(el: HTMLElement | null) {
  if (!el) return;
  const margin = 8;
  el.style.marginLeft = '0px';
  const { left, right } = el.getBoundingClientRect();
  const max = document.documentElement.clientWidth - margin;
  const shift = left < margin ? margin - left : right > max ? max - right : 0;
  el.style.marginLeft = `${shift}px`;
}

/**
 * Renders Japanese text with inline `漢字[かんじ]` notation using both:
 * - Shared knownKanjiSet (hide Furigana on learned Kanji)
 * - Interactive Tap-Glossar popover (reading + German meaning + known toggle)
 */
export function JapaneseText({
  text,
  showFurigana,
  className,
  interactive = true,
}: JapaneseTextProps) {
  const ctx = useContext(KnownKanjiContext);
  const segments = parseRuby(text);
  const meanings = interactive ? wordMeaningsBySegment(text) : undefined;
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
        if (resolved.display === 'hiragana') {
          return (
            <span key={idx} title={resolved.originalKanji} className="kanji-hiragana-fallback">
              {resolved.text}
            </span>
          );
        }
        if (!interactive) {
          return resolved.display === 'known_kanji' ? (
            <span key={idx}>{resolved.base}</span>
          ) : (
            <ruby key={idx}>
              {resolved.base}
              <rp>(</rp>
              <rt>{resolved.reading}</rt>
              <rp>)</rp>
            </ruby>
          );
        }
        return (
          <InteractiveKanjiToken
            key={idx}
            base={resolved.base}
            reading={resolved.reading}
            displayMode={resolved.display}
            meaning={meanings?.get(idx)}
          />
        );
      })}
    </span>
  );
}
