import { FULL_VOCAB_LIST } from '../data/vocabBank';
import { finalizeRomaji, katakanaToHiragana } from './romajiToKana';

/** Single meanings without remarks: „Essen (höflich)“ and „Reis / Essen“ share „essen“. */
export function getGlossParts(de: string): string[] {
  return de
    .replace(/\([^)]*\)/g, '')
    .toLowerCase()
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);
}

const VOWEL_ROWS: [string, string][] = [
  ['あ', 'あかがさざただなはばぱまやらわゃぁ'],
  ['い', 'いきぎしじちぢにひびぴみりぃ'],
  ['う', 'うくぐすずつづぬふぶぷむゆるゅぅゔ'],
  ['え', 'えけげせぜてでねへべぺめれぇ'],
  ['お', 'おこごそぞとどのほぼぽもよろをょぉ'],
];

/** コーヒー, こーひー and こおひい are the same answer: romaji input has no long vowel mark of its own. */
export function normalizeWrittenWord(raw: string): string {
  return katakanaToHiragana(finalizeRomaji(raw.trim().normalize('NFKC')))
    .replace(/[\s、。・/〜～~]/g, '')
    .replace(/([\u3041-\u3096])[ー-]/g, (_, kana: string) => kana + (VOWEL_ROWS.find(([, row]) => row.includes(kana))?.[0] ?? ''));
}

/** Accepts the word itself, its reading, and every other word of the list with the same German meaning. */
export function isWrittenVocabCorrect(input: string, key: string, de: string): boolean {
  const typed = normalizeWrittenWord(input);
  if (!typed) return false;
  const meanings = new Set(getGlossParts(de));
  return FULL_VOCAB_LIST.some(
    (item) =>
      (item.jp === key || getGlossParts(item.de).some((part) => meanings.has(part))) &&
      (normalizeWrittenWord(item.jp) === typed || normalizeWrittenWord(item.reading) === typed),
  );
}
