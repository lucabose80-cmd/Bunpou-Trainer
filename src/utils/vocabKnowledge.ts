import { VOCAB_DICTIONARY, VocabItem } from '../data/vocabBank';
import { VocabHelpMode, VocabHint, VocabProgress } from '../types/grammar';

export function normalizeVocabKey(jpOrHint: string): string {
  return jpOrHint.replace(/\(.*?\)|（.*?）|\s+/g, '').trim();
}

export function getVocabProgress(
  map: Record<string, VocabProgress>,
  key: string,
): VocabProgress {
  const norm = normalizeVocabKey(key);
  return (
    map[norm] ?? {
      exposures: 0,
      lookups: 0,
      known: false,
      lastSeenAt: null,
    }
  );
}

export function isVocabKnown(
  map: Record<string, VocabProgress>,
  key: string,
): boolean {
  const entry = map[normalizeVocabKey(key)];
  if (!entry) return false;
  return entry.known || (entry.exposures >= 3 && entry.lookups === 0);
}

export function countKnownVocab(map: Record<string, VocabProgress>): number {
  return Object.keys(map).filter((k) => isVocabKnown(map, k)).length;
}

export function recordVocabLookup(
  map: Record<string, VocabProgress>,
  key: string,
): Record<string, VocabProgress> {
  const norm = normalizeVocabKey(key);
  if (!norm) return map;
  const prev = getVocabProgress(map, norm);
  return {
    ...map,
    [norm]: {
      exposures: 0,
      lookups: prev.lookups + 1,
      known: false,
      lastSeenAt: new Date().toISOString(),
    },
  };
}

export function recordVocabUnassistedExposure(
  map: Record<string, VocabProgress>,
  keys: string[],
): Record<string, VocabProgress> {
  if (keys.length === 0) return map;
  const now = new Date().toISOString();
  const next = { ...map };

  for (const raw of keys) {
    const norm = normalizeVocabKey(raw);
    if (!norm) continue;
    const prev = getVocabProgress(next, norm);
    const exposures = prev.exposures + 1;
    next[norm] = {
      ...prev,
      exposures,
      known: prev.known || (exposures >= 3 && prev.lookups === 0),
      lastSeenAt: now,
    };
  }

  return next;
}

export function setVocabKnownManual(
  map: Record<string, VocabProgress>,
  key: string,
  known: boolean,
): Record<string, VocabProgress> {
  const norm = normalizeVocabKey(key);
  if (!norm) return map;
  const prev = getVocabProgress(map, norm);
  return {
    ...map,
    [norm]: {
      ...prev,
      known,
      lookups: known ? 0 : prev.lookups,
      exposures: known ? Math.max(prev.exposures, 3) : 0,
      lastSeenAt: new Date().toISOString(),
    },
  };
}

export function partitionVocabHints(
  hints: VocabHint[],
  vocabKnowledge: Record<string, VocabProgress>,
  mode: VocabHelpMode,
): { visible: VocabHint[]; hiddenKnown: VocabHint[] } {
  if (mode === 'off') {
    return { visible: [], hiddenKnown: hints };
  }
  if (mode === 'always') {
    return { visible: hints, hiddenKnown: [] };
  }

  const visible: VocabHint[] = [];
  const hiddenKnown: VocabHint[] = [];
  for (const hint of hints) {
    if (isVocabKnown(vocabKnowledge, hint.jp)) {
      hiddenKnown.push(hint);
    } else {
      visible.push(hint);
    }
  }
  return { visible, hiddenKnown };
}

export function lookupWordMeaning(base: string, reading?: string): VocabItem | undefined {
  const cleanBase = base.trim();
  const cleanReading = reading?.trim();
  return VOCAB_DICTIONARY.find(
    (item) =>
      item.jp === cleanBase ||
      (cleanReading && item.reading === cleanReading) ||
      (cleanBase.length >= 1 && item.jp.startsWith(cleanBase) && item.jp.length <= cleanBase.length + 1),
  );
}
