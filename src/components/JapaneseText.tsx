import { createContext, useContext, useState } from 'react';
import { UnknownKanjiMode, VocabProgress } from '../types/grammar';
import { resolveKanjiToken, WordDisplay } from '../utils/knownKanjiSync';
import { parseRuby } from '../utils/rubyParser';
import { WordMeaning, wordMeaningsBySegment } from '../utils/vocabHints';
import { isVocabKnown } from '../utils/vocabKnowledge';

export interface KnownKanjiContextValue {
  knownKanjiSet: Set<string>;
  unknownKanjiMode: UnknownKanjiMode;
  /** Overrides the rule for learned kanji: exams print words the same way for everyone. */
  printedAs?: (word: string) => WordDisplay;
  vocabKnowledge?: Record<string, VocabProgress>;
  onVocabLookup?: (key: string) => void;
  onToggleVocabKnown?: (key: string, known: boolean) => void;
}

export const KnownKanjiContext = createContext<KnownKanjiContextValue>({
  knownKanjiSet: new Set<string>(),
  unknownKanjiMode: 'hiragana',
});

interface JapaneseTextProps {
  text: string;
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
  displayMode: 'known_kanji' | 'ruby' | 'hiragana';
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
        className={`kanji-known-btn ${displayMode === 'known_kanji' ? '' : 'kanji-ruby-btn'}`}
        onClick={handleTap}
        onBlur={() => {
          setTimeout(() => setPeekOpen(false), 120);
        }}
        aria-label={displayMode === 'hiragana' ? `${reading} – Bedeutung anzeigen` : `${base} – Lesung & Bedeutung anzeigen`}
        aria-expanded={peekOpen}
      >
        {displayMode === 'ruby' ? (
          <ruby>
            {base}
            <rp>(</rp>
            <rt>{reading}</rt>
            <rp>)</rp>
          </ruby>
        ) : displayMode === 'hiragana' ? (
          reading
        ) : (
          base
        )}
      </button>
      {peekOpen && (
        <span className="kanji-peek-popover" role="tooltip" ref={keepInViewport}>
          {displayMode !== 'hiragana' && <span>{reading}</span>}
          {meaning && <span className="peek-de">{displayMode !== 'hiragana' && ' · '}{meaning.de}</span>}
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
 * Renders Japanese text with inline `漢字[かんじ]` notation:
 * - Kanji learned in the Kanji-Trainer appear as they are, other words in hiragana.
 *   Reading texts set `unknownKanjiMode` in the context to show them with furigana instead.
 * - Interactive Tap-Glossar popover (reading + German meaning + known toggle)
 */
export function JapaneseText({
  text,
  className,
  interactive = true,
}: JapaneseTextProps) {
  const ctx = useContext(KnownKanjiContext);
  const segments = parseRuby(text);
  const meanings = interactive ? wordMeaningsBySegment(text) : undefined;

  return (
    <span className={className ? `jp-text ${className}` : 'jp-text'}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <span key={idx}>{seg.value}</span>;
        }
        const resolved = ctx.printedAs
          ? { display: ctx.printedAs(seg.base), base: seg.base, reading: seg.rt }
          : resolveKanjiToken(seg.base, seg.rt, ctx.knownKanjiSet, ctx.unknownKanjiMode);
        if (resolved.display === 'plain') {
          return <span key={idx}>{resolved.text}</span>;
        }
        const meaning = meanings?.get(idx);
        // Without a meaning a tap on a word in hiragana would show nothing new.
        if (!interactive || (resolved.display === 'hiragana' && !meaning)) {
          if (resolved.display === 'hiragana') return <span key={idx}>{resolved.reading}</span>;
          if (resolved.display === 'known_kanji') return <span key={idx}>{resolved.base}</span>;
          return (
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
            meaning={meaning}
          />
        );
      })}
    </span>
  );
}
