import { VocabLevel } from './vocabBank';

/**
 * Example words of the kanji cards in the Kanji-Trainer. They belong to the vocabulary list of both
 * apps, but not to `VOCAB_DICTIONARY`: as hints, words like 前に or 後で would give answers away.
 */
export const KANJI_CARD_VOCAB: [jp: string, reading: string, de: string, level: VocabLevel][] = [
  ['二月', 'にがつ', 'Februar', 'N5'],
  ['三月', 'さんがつ', 'März', 'N5'],
  ['四月', 'しがつ', 'April', 'N5'],
  ['五月', 'ごがつ', 'Mai', 'N5'],
  ['六月', 'ろくがつ', 'Juni', 'N5'],
  ['七月', 'しちがつ', 'Juli', 'N5'],
  ['八月', 'はちがつ', 'August', 'N5'],
  ['九月', 'くがつ', 'September', 'N5'],
  ['十月', 'じゅうがつ', 'Oktober', 'N5'],
  ['三百', 'さんびゃく', 'dreihundert', 'N5'],
  ['二千', 'にせん', 'zweitausend', 'N5'],
  ['一万', 'いちまん', 'zehntausend', 'N5'],
  ['百円', 'ひゃくえん', '100 Yen', 'N5'],
  ['円い', 'まるい', 'rund', 'N5'],
  ['花火', 'はなび', 'Feuerwerk', 'N5'],
  ['前に', 'まえに', 'bevor', 'N5'],
  ['後で', 'あとで', 'später', 'N5'],
  ['朝早く', 'あさはやく', 'früh am Morgen', 'N5'],
  ['男の人', 'おとこのひと', 'Mann', 'N5'],
  ['女の人', 'おんなのひと', 'Frau', 'N5'],
  ['友人', 'ゆうじん', 'Freund', 'N5'],
  ['私立', 'しりつ', 'privat', 'N5'],
  ['東京駅', 'とうきょうえき', 'Bahnhof Tokio', 'N5'],
  ['中国', 'ちゅうごく', 'China', 'N5'],
  ['中古', 'ちゅうこ', 'gebraucht', 'N5'],
  ['天国', 'てんごく', 'Himmel', 'N5'],
  ['大雨', 'おおあめ', 'starker Regen', 'N5'],
  ['読書', 'どくしょ', 'Lesen', 'N5'],
  ['労働', 'ろうどう', 'Arbeit', 'N4'],
  ['帰国', 'きこく', 'Rückkehr', 'N4'],
  ['起こる', 'おこる', 'passieren', 'N4'],
  ['招待', 'しょうたい', 'Einladung', 'N4'],
  ['国立', 'こくりつ', 'staatlich', 'N4'],
  ['競走', 'きょうそう', 'Wettlauf', 'N4'],
  ['思い出', 'おもいで', 'Erinnerung', 'N4'],
  ['考え', 'かんがえ', 'Idee', 'N4'],
  ['知り合い', 'しりあい', 'Bekannter', 'N4'],
  ['文字', 'もじ', 'Schriftzeichen', 'N4'],
  ['試す', 'ためす', 'probieren', 'N4'],
  ['金魚', 'きんぎょ', 'Goldfisch', 'N4'],
  ['若者', 'わかもの', 'Jugendlicher', 'N4'],
  ['水族館', 'すいぞくかん', 'Aquarium', 'N4'],
  ['姉妹', 'しまい', 'Schwestern', 'N4'],
  ['海外', 'かいがい', 'Übersee', 'N4'],
  ['富士山', 'ふじさん', 'Mount Fuji', 'N4'],
  ['主人', 'しゅじん', 'Ehemann / Hausherr', 'N4'],
  ['主に', 'おもに', 'hauptsächlich', 'N4'],
  ['死', 'し', 'Tod', 'N4'],
  ['東洋', 'とうよう', 'der Osten / Asien', 'N4'],
  ['回す', 'まわす', 'etwas drehen', 'N4'],
  ['一回', 'いっかい', 'einmal', 'N4'],
  ['国民', 'こくみん', 'Volk / Staatsbürger', 'N4'],
  ['県', 'けん', 'Präfektur', 'N4'],
  ['区', 'く', 'Stadtbezirk', 'N4'],
  ['校門', 'こうもん', 'Schultor', 'N4'],
  ['本当', 'ほんとう', 'wirklich', 'Extra'],
  ['苦労', 'くろう', 'Mühe / Strapaze', 'Extra'],
  ['例', 'れい', 'Beispiel', 'Extra'],
  ['参る', 'まいる', 'gehen / kommen (bescheiden)', 'Extra'],
  ['招く', 'まねく', 'einladen', 'Extra'],
  ['訓読み', 'くんよみ', 'Kun-Lesung', 'Extra'],
  ['訓練', 'くんれん', 'Training', 'Extra'],
  ['得る', 'える', 'erhalten', 'Extra'],
  ['感覚', 'かんかく', 'Gefühl', 'Extra'],
  ['昼寝', 'ひるね', 'Mittagsschlaf', 'Extra'],
  ['感じる', 'かんじる', 'fühlen / spüren', 'Extra'],
  ['感謝', 'かんしゃ', 'Dankbarkeit', 'Extra'],
  ['競技', 'きょうぎ', 'Wettkampf / Disziplin', 'Extra'],
  ['競う', 'きそう', 'wetteifern', 'Extra'],
];

/** 思い出 + おもいで → 思[おも]い出[で] */
export function toRuby(jp: string, reading: string): string {
  const parts = jp.match(/[\u4e00-\u9faf々]+|[^\u4e00-\u9faf々]+/g) ?? [];
  const isKanji = (part: string) => /[\u4e00-\u9faf々]/.test(part);
  const match = reading.match(new RegExp(`^${parts.map((p) => (isKanji(p) ? '(.+?)' : p)).join('')}$`));
  let group = 0;
  return match ? parts.map((p) => (isKanji(p) ? `${p}[${match[(group += 1)]}]` : p)).join('') : jp;
}
