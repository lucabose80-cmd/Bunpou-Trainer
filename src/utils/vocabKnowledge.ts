import { FULL_VOCAB_LIST } from '../data/vocabBank';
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
  return entry.known || entry.exposures >= 3;
}

/** The later action wins, so a word that was looked up or marked as unknown again stays unknown. */
export function mergeVocabKnowledge(
  local: Record<string, VocabProgress>,
  remote: Record<string, VocabProgress>,
): Record<string, VocabProgress> {
  const next = { ...local };
  let changed = false;
  for (const [raw, r] of Object.entries(remote)) {
    const key = normalizeVocabKey(raw);
    if (!key || !r || typeof r !== 'object') continue;
    const l = next[key];
    const lTime = l?.lastSeenAt ?? '';
    const rTime = r.lastSeenAt ?? '';
    if (l && lTime > rTime) continue;
    const merged: VocabProgress =
      l && lTime === rTime
        ? {
            exposures: Math.max(l.exposures ?? 0, r.exposures ?? 0),
            lookups: Math.max(l.lookups ?? 0, r.lookups ?? 0),
            known: Boolean(l.known || r.known),
            lastSeenAt: l.lastSeenAt,
          }
        : r;
    if (
      l &&
      l.exposures === merged.exposures &&
      l.lookups === merged.lookups &&
      l.known === merged.known &&
      l.lastSeenAt === merged.lastSeenAt
    ) {
      continue;
    }
    next[key] = merged;
    changed = true;
  }
  return changed ? next : local;
}

export function countKnownVocab(map: Record<string, VocabProgress>): number {
  return Object.keys(map).filter((k) => isVocabKnown(map, k)).length;
}

const KANJI = /[\u4e00-\u9faf]/;
const SHORT_HIRAGANA = /^[\u3041-\u309f]{1,2}$/;

/** 電車 does not contain the word 車, and 猫はいます does not contain はい. */
function isWholeWord(key: string, before: string, after: string): boolean {
  if (SHORT_HIRAGANA.test(key)) return before === '' || /[\s、。！？「」『』（）・]/.test(before);
  if (KANJI.test(key[0]) && KANJI.test(before)) return false;
  return !(KANJI.test(key[key.length - 1]) && KANJI.test(after));
}

export function extractVocabKeysFromJapaneseText(textWithOrWithoutRuby: string): string[] {
  const plain = textWithOrWithoutRuby.replace(/\[[^\]]*\]/g, '');
  const found = new Set<string>();
  for (const item of FULL_VOCAB_LIST) {
    const key = normalizeVocabKey(item.jp);
    if (!key) continue;
    if (key.length < 2 && !KANJI.test(key)) continue;
    for (let at = plain.indexOf(key); at >= 0; at = plain.indexOf(key, at + 1)) {
      if (isWholeWord(key, plain[at - 1] ?? '', plain[at + key.length] ?? '')) {
        found.add(key);
        break;
      }
    }
  }
  return Array.from(found);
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
    const promoted = prev.known || exposures >= 3;
    next[norm] = {
      ...prev,
      exposures,
      lookups: promoted ? 0 : prev.lookups,
      known: promoted,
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

/**
 * Words an answer proves the learner knows: only from a correct answer, and only
 * words whose German meaning was not on screen (shown hint chip or lookup).
 */
export function getProvenVocab(
  hints: VocabHint[],
  vocabKnowledge: Record<string, VocabProgress>,
  mode: VocabHelpMode,
  isCorrect: boolean,
  lookedUp: ReadonlySet<string>,
): string[] {
  if (!isCorrect) return [];
  return partitionVocabHints(hints, vocabKnowledge, mode)
    .hiddenKnown.map((h) => h.jp)
    .filter((jp) => !lookedUp.has(jp));
}
