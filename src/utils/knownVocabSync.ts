import { doc, onSnapshot, setDoc, Unsubscribe } from 'firebase/firestore';
import { db } from '../firebase';
import { VocabProgress } from '../types/grammar';
import { isVocabKnown, normalizeVocabKey } from './vocabKnowledge';

export const KNOWN_VOCAB_CACHE_KEY = 'known_vocab_cache';

export interface KnownVocabPayload {
  known: string[];
  learning: string[];
  updatedAt: string;
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
/** Lists last seen on (or written to) the server; an identical push would only wake every listener again. */
let lastSyncedLists: { uid: string; key: string } | null = null;

function listsKey(known: string[], learning: string[]): string {
  return JSON.stringify([[...known].sort(), [...learning].sort()]);
}

export function extractKnownAndLearningLists(
  vocabKnowledge: Record<string, VocabProgress>,
): { known: string[]; learning: string[] } {
  const known = new Set<string>();
  const learning = new Set<string>();

  for (const [key, entry] of Object.entries(vocabKnowledge)) {
    const norm = normalizeVocabKey(key);
    if (!norm) continue;
    if (isVocabKnown(vocabKnowledge, norm)) {
      known.add(norm);
    } else if (entry.exposures > 0 || entry.lookups > 0) {
      learning.add(norm);
    }
  }

  return {
    known: Array.from(known).sort(),
    learning: Array.from(learning).sort(),
  };
}

export function saveCachedKnownVocab(payload: KnownVocabPayload): void {
  try {
    localStorage.setItem(KNOWN_VOCAB_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

/**
 * Adds words from the shared lists that are missing here. The lists have no timestamps, so for a word
 * with an own entry `mergeVocabKnowledge` decides. Returns the same `local` reference without changes.
 */
export function mergeRemoteKnownVocab(
  local: Record<string, VocabProgress>,
  remote: KnownVocabPayload,
): Record<string, VocabProgress> {
  const next = { ...local };
  let changed = false;
  const add = (raw: string, known: boolean) => {
    const key = normalizeVocabKey(raw);
    if (!key || next[key]) return;
    changed = true;
    next[key] = { exposures: known ? 3 : 1, lookups: 0, known, lastSeenAt: null };
  };
  remote.known.forEach((key) => add(key, true));
  remote.learning.forEach((key) => add(key, false));
  return changed ? next : local;
}

/**
 * Follows the vocabulary in the backup of the Kanji-Trainer app. Unlike the plain lists in `shared/knownVocab`
 * it carries timestamps, so forgetting a word there counts here as well.
 */
export function subscribeOtherAppVocab(
  uid: string,
  onChange: (vocab: Record<string, VocabProgress>) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, 'users', uid, 'apps', 'kanji-trainer'),
    (snap) => {
      const vocab: unknown = snap.exists() ? snap.data().vocabKnowledge : null;
      if (vocab && typeof vocab === 'object') onChange(vocab as Record<string, VocabProgress>);
    },
    (err) => console.warn('Vocab listener paused/offline:', err),
  );
}

export function subscribeKnownVocab(
  uid: string,
  onChange: (payload: KnownVocabPayload) => void,
): Unsubscribe {
  const ref = doc(db, 'users', uid, 'shared', 'knownVocab');
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) return;
    const data = snap.data();
    const payload: KnownVocabPayload = {
      known: Array.isArray(data.known) ? data.known.filter((x): x is string => typeof x === 'string') : [],
      learning: Array.isArray(data.learning) ? data.learning.filter((x): x is string => typeof x === 'string') : [],
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
    };
    lastSyncedLists = { uid, key: listsKey(payload.known, payload.learning) };
    saveCachedKnownVocab(payload);
    onChange(payload);
  });
}

export async function pushKnownVocabNow(
  uid: string,
  vocabKnowledge: Record<string, VocabProgress>,
): Promise<string> {
  const { known, learning } = extractKnownAndLearningLists(vocabKnowledge);
  const updatedAt = new Date().toISOString();
  const payload: KnownVocabPayload = { known, learning, updatedAt };
  saveCachedKnownVocab(payload);
  await setDoc(doc(db, 'users', uid, 'shared', 'knownVocab'), payload, { merge: true });
  return updatedAt;
}

export function scheduleKnownVocabSync(
  uid: string | null,
  vocabKnowledge: Record<string, VocabProgress>,
): void {
  const { known, learning } = extractKnownAndLearningLists(vocabKnowledge);
  saveCachedKnownVocab({ known, learning, updatedAt: new Date().toISOString() });
  if (!uid) return;

  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  if (lastSyncedLists?.uid === uid && lastSyncedLists.key === listsKey(known, learning)) return;
  debounceTimer = setTimeout(() => {
    void pushKnownVocabNow(uid, vocabKnowledge).catch((err) =>
      console.warn('Vocab sync deferred/offline:', err),
    );
  }, 800);
}
