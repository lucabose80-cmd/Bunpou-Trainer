import { doc, onSnapshot, Unsubscribe } from 'firebase/firestore';
import { db } from '../firebase';
import { UnknownKanjiMode } from '../types/grammar';

export const KNOWN_KANJI_CACHE_KEY = 'known_kanji_cache';

const KANJI_REGEX = /[\u4e00-\u9faf\u3400-\u4dbf]/g;

export interface KnownKanjiCache {
  kanji: string[];
  minLevel: 'learned' | 'familiar' | 'mastered';
  updatedAt: string | null;
}

export function loadCachedKnownKanji(): KnownKanjiCache {
  try {
    const raw = localStorage.getItem(KNOWN_KANJI_CACHE_KEY);
    if (!raw) return { kanji: [], minLevel: 'learned', updatedAt: null };
    const parsed = JSON.parse(raw) as Partial<KnownKanjiCache>;
    return {
      kanji: Array.isArray(parsed.kanji) ? parsed.kanji.filter((k) => typeof k === 'string') : [],
      minLevel:
        parsed.minLevel === 'familiar' || parsed.minLevel === 'mastered'
          ? parsed.minLevel
          : 'learned',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return { kanji: [], minLevel: 'learned', updatedAt: null };
  }
}

export function saveCachedKnownKanji(cache: KnownKanjiCache): void {
  try {
    localStorage.setItem(KNOWN_KANJI_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage errors
  }
}

export function subscribeKnownKanji(
  uid: string,
  onChange: (cache: KnownKanjiCache) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const ref = doc(db, 'users', uid, 'shared', 'knownKanji');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        const empty: KnownKanjiCache = { kanji: [], minLevel: 'learned', updatedAt: null };
        saveCachedKnownKanji(empty);
        onChange(empty);
        return;
      }
      const data = snap.data();
      const cache: KnownKanjiCache = {
        kanji: Array.isArray(data.kanji) ? data.kanji.filter((k): k is string => typeof k === 'string') : [],
        minLevel:
          data.minLevel === 'familiar' || data.minLevel === 'mastered'
            ? data.minLevel
            : 'learned',
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
      };
      saveCachedKnownKanji(cache);
      onChange(cache);
    },
    (error) => {
      if (onError) onError(error);
    },
  );
}

export type ResolvedKanjiToken =
  | { display: 'plain'; text: string }
  | { display: 'known_kanji'; base: string; reading: string }
  | { display: 'ruby'; base: string; reading: string }
  | { display: 'hiragana'; text: string; originalKanji: string };

/**
 * Applies the shared Kanji-Sync display rule to a single `base[reading]` token.
 */
export function resolveKanjiToken(
  base: string,
  reading: string,
  knownKanjiSet: Set<string>,
  mode: UnknownKanjiMode,
  forceRevealAll: boolean,
): ResolvedKanjiToken {
  const kanjiChars = base.match(KANJI_REGEX);
  if (!kanjiChars || kanjiChars.length === 0) {
    return { display: 'plain', text: base };
  }

  if (forceRevealAll || mode === 'all_furigana') {
    return { display: 'ruby', base, reading };
  }

  const allKnown = kanjiChars.every((ch) => knownKanjiSet.has(ch));
  if (allKnown) {
    return { display: 'known_kanji', base, reading };
  }

  if (mode === 'hiragana') {
    return { display: 'hiragana', text: reading, originalKanji: base };
  }

  return { display: 'ruby', base, reading };
}
