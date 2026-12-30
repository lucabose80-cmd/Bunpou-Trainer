import { doc, onSnapshot, setDoc, Unsubscribe } from 'firebase/firestore';
import { db } from '../firebase';
import { VocabProgress } from '../types/grammar';
import { knownFromList } from './sharedVocabCount';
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
 * Adds known words from the shared lists that are missing here. The lists carry no counts, so words still
 * being learned come from `subscribeOtherAppVocab`; an own entry is always more exact than the list.
 * Returns the same `local` reference without changes.
 */
export function mergeRemoteKnownVocab(
  local: Record<string, VocabProgress>,
  remote: KnownVocabPayload,
): Record<string, VocabProgress> {
  const missing = remote.known.map((raw) => normalizeVocabKey(raw)).filter((key) => key && !local[key]);
  if (missing.length === 0) return local;
  const next = { ...local };
  for (const key of missing) next[key] = knownFromList();
  return next;
}

/** Was eine App vom gespeicherten Stand der anderen braucht. */
export interface OtherAppState {
  vocabKnowledge?: Record<string, VocabProgress>;
  resetAt?: string | null;
}

/**
 * Follows the vocabulary in the backup of the Kanji-Trainer app. Unlike the plain lists in `shared/knownVocab`
 * it carries the counts, so reading or looking up a word there counts here as well.
 */
export function subscribeOtherAppVocab(
  uid: string,
  onChange: (remote: OtherAppState) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, 'users', uid, 'apps', 'kanji-trainer'),
    (snap) => {
      if (!snap.exists()) return;
      const { vocabKnowledge, resetAt } = snap.data() as OtherAppState;
      onChange({ vocabKnowledge, resetAt });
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
