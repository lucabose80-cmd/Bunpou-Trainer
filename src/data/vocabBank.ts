import { JlptLevel } from '../types/grammar';
import { CORE_VOCAB_LIST } from './coreVocab';
import { CORE_VOCAB_EXTRA } from './coreVocabExtra';
import { JLPT_VOCAB } from './jlptVocab';
import { KANJI_CARD_VOCAB, toRuby } from './kanjiCardVocab';

/** „Extra“ marks words above N4, as in the Kanji-Trainer. */
export type VocabLevel = JlptLevel | 'Extra';

export interface VocabItem {
  id: string;
  jp: string;
  ruby: string;
  reading: string;
  de: string;
  level: JlptLevel;
}

export const PLACE_ITEMS: VocabItem[] = [
  { id: 'cafe', jp: 'カフェ', ruby: 'カフェ', reading: 'かふぇ', de: 'Café', level: 'N5' },
  { id: 'library', jp: '図書館', ruby: '図書館[としょかん]', reading: 'としょかん', de: 'Bibliothek', level: 'N5' },
  { id: 'room', jp: '部屋', ruby: '部屋[へや]', reading: 'へや', de: 'Zimmer', level: 'N5' },
  { id: 'station', jp: '駅', ruby: '駅[えき]', reading: 'えき', de: 'Bahnhof', level: 'N5' },
  { id: 'park', jp: '公園', ruby: '公園[こうえん]', reading: 'こうえん', de: 'Park', level: 'N5' },
  { id: 'school', jp: '学校', ruby: '学校[がっこう]', reading: 'がっこう', de: 'Schule', level: 'N5' },
  { id: 'restaurant', jp: 'レストラン', ruby: 'レストラン', reading: 'れすとらん', de: 'Restaurant', level: 'N5' },
  { id: 'supermarket', jp: 'スーパー', ruby: 'スーパー', reading: 'すーぱー', de: 'Supermarkt', level: 'N5' },
  { id: 'hospital', jp: '病院', ruby: '病院[びょういん]', reading: 'びょういん', de: 'Krankenhaus', level: 'N5' },
  { id: 'post_office', jp: '郵便局', ruby: '郵便局[ゆうびんきょく]', reading: 'ゆうびんきょく', de: 'Postamt', level: 'N5' },
  { id: 'bank', jp: '銀行', ruby: '銀行[ぎんこう]', reading: 'ぎんこう', de: 'Bank', level: 'N5' },
  { id: 'airport', jp: '空港', ruby: '空港[くうこう]', reading: 'くうこう', de: 'Flughafen', level: 'N4' },
  { id: 'bookstore', jp: '本屋', ruby: '本屋[ほんや]', reading: 'ほんや', de: 'Buchladen', level: 'N5' },
  { id: 'cinema', jp: '映画館', ruby: '映画館[えいがかん]', reading: 'えいがかん', de: 'Kino', level: 'N5' },
  { id: 'museum', jp: '美術館', ruby: '美術館[びじゅつかん]', reading: 'びじゅつかん', de: 'Kunstmuseum', level: 'N4' },
  { id: 'office', jp: '会社', ruby: '会社[かいしゃ]', reading: 'かいしゃ', de: 'Büro / Firma', level: 'N5' },
  { id: 'kitchen', jp: '台所', ruby: '台所[だいどころ]', reading: 'だいどころ', de: 'Küche', level: 'N5' },
  { id: 'university', jp: '大学', ruby: '大学[だいがく]', reading: 'だいがく', de: 'Universität', level: 'N5' },
  { id: 'beach', jp: '海', ruby: '海[うみ]', reading: 'うみ', de: 'Meer', level: 'N5' },
  { id: 'mountain', jp: '山', ruby: '山[やま]', reading: 'やま', de: 'Berg', level: 'N5' },
  { id: 'hotel', jp: 'ホテル', ruby: 'ホテル', reading: 'ほてる', de: 'Hotel', level: 'N5' },
  { id: 'department_store', jp: 'デパート', ruby: 'デパート', reading: 'でぱーと', de: 'Kaufhaus', level: 'N5' },
  { id: 'pool', jp: 'プール', ruby: 'プール', reading: 'ぷーる', de: 'Schwimmbad', level: 'N5' },
  { id: 'convenience_store', jp: 'コンビニ', ruby: 'コンビニ', reading: 'こんびに', de: 'Convenience Store', level: 'N5' },
];

export const TIME_ITEMS: VocabItem[] = [
  { id: 'today', jp: '今日', ruby: '今日[きょう]', reading: 'きょう', de: 'heute', level: 'N5' },
  { id: 'tomorrow', jp: '明日', ruby: '明日[あした]', reading: 'あした', de: 'morgen', level: 'N5' },
  { id: 'yesterday', jp: '昨日', ruby: '昨日[きのう]', reading: 'きのう', de: 'gestern', level: 'N5' },
  { id: 'every_day', jp: '毎日', ruby: '毎日[まいにち]', reading: 'まいにち', de: 'jeden Tag', level: 'N5' },
  { id: 'next_week', jp: '来週', ruby: '来週[らいしゅう]', reading: 'らいしゅう', de: 'nächste Woche', level: 'N5' },
  { id: 'last_week', jp: '先週', ruby: '先週[せんしゅう]', reading: 'せんしゅう', de: 'letzte Woche', level: 'N5' },
  { id: 'this_morning', jp: '今朝', ruby: '今朝[けさ]', reading: 'けさ', de: 'heute Morgen', level: 'N5' },
  { id: 'tonight', jp: '今晩', ruby: '今晩[こんばん]', reading: 'こんばん', de: 'heute Abend', level: 'N5' },
  { id: 'weekend', jp: '週末', ruby: '週末[しゅうまつ]', reading: 'しゅうまつ', de: 'Wochenende', level: 'N4' },
  { id: 'next_month', jp: '来月', ruby: '来月[らいげつ]', reading: 'らいげつ', de: 'nächsten Monat', level: 'N5' },
  { id: 'next_year', jp: '来年', ruby: '来年[らいねん]', reading: 'らいねん', de: 'nächstes Jahr', level: 'N5' },
  { id: 'every_morning', jp: '毎朝', ruby: '毎朝[まいあさ]', reading: 'まいあさ', de: 'jeden Morgen', level: 'N5' },
  { id: 'every_night', jp: '毎晩', ruby: '毎晩[まいばん]', reading: 'まいばん', de: 'jeden Abend', level: 'N5' },
];

const OBJ: Record<string, VocabItem> = {
  ramen: { id: 'ramen', jp: 'ラーメン', ruby: 'ラーメン', reading: 'らーめん', de: 'Ramen', level: 'N5' },
  sushi: { id: 'sushi', jp: '寿司', ruby: '寿司[すし]', reading: 'すし', de: 'Sushi', level: 'N5' },
  curry: { id: 'curry', jp: 'カレー', ruby: 'カレー', reading: 'かれー', de: 'Curry', level: 'N5' },
  bread: { id: 'bread', jp: 'パン', ruby: 'パン', reading: 'ぱん', de: 'Brot', level: 'N5' },
  salad: { id: 'salad', jp: 'サラダ', ruby: 'サラダ', reading: 'さらだ', de: 'Salat', level: 'N5' },
  cake: { id: 'cake', jp: 'ケーキ', ruby: 'ケーキ', reading: 'けーき', de: 'Kuchen', level: 'N5' },
  coffee: { id: 'coffee', jp: 'コーヒー', ruby: 'コーヒー', reading: 'こーひー', de: 'Kaffee', level: 'N5' },
  tea: { id: 'tea', jp: 'お茶', ruby: 'お茶[ちゃ]', reading: 'おちゃ', de: 'Tee', level: 'N5' },
  water: { id: 'water', jp: '水', ruby: '水[みず]', reading: 'みず', de: 'Wasser', level: 'N5' },
  milk: { id: 'milk', jp: '牛乳', ruby: '牛乳[ぎゅうにゅう]', reading: 'ぎゅうにゅう', de: 'Milch', level: 'N5' },
  juice: { id: 'juice', jp: 'ジュース', ruby: 'ジュース', reading: 'じゅーす', de: 'Saft', level: 'N5' },
  dinner: { id: 'dinner', jp: '晩ごはん', ruby: '晩[ばん]ごはん', reading: 'ばんごはん', de: 'Abendessen', level: 'N5' },
  vegetables: { id: 'vegetables', jp: '野菜', ruby: '野菜[やさい]', reading: 'やさい', de: 'Gemüse', level: 'N5' },
  book: { id: 'book', jp: '本', ruby: '本[ほん]', reading: 'ほん', de: 'Buch', level: 'N5' },
  newspaper: { id: 'newspaper', jp: '新聞', ruby: '新聞[しんぶん]', reading: 'しんぶん', de: 'Zeitung', level: 'N5' },
  magazine: { id: 'magazine', jp: '雑誌', ruby: '雑誌[ざっし]', reading: 'ざっし', de: 'Zeitschrift', level: 'N5' },
  kanji: { id: 'kanji', jp: '漢字', ruby: '漢字[かんじ]', reading: 'かんじ', de: 'Kanji', level: 'N5' },
  movie: { id: 'movie', jp: '映画', ruby: '映画[えいが]', reading: 'えいが', de: 'Film', level: 'N5' },
  letter: { id: 'letter', jp: '手紙', ruby: '手紙[てがみ]', reading: 'てがみ', de: 'Brief', level: 'N5' },
  email: { id: 'email', jp: 'メール', ruby: 'メール', reading: 'めーる', de: 'E-Mail', level: 'N5' },
  report: { id: 'report', jp: 'レポート', ruby: 'レポート', reading: 'れぽーと', de: 'Bericht', level: 'N4' },
  ticket: { id: 'ticket', jp: 'チケット', ruby: 'チケット', reading: 'ちけっと', de: 'Ticket', level: 'N4' },
  japanese: { id: 'japanese', jp: '日本語', ruby: '日本語[にほんご]', reading: 'にほんご', de: 'Japanisch', level: 'N5' },
  english: { id: 'english', jp: '英語', ruby: '英語[えいご]', reading: 'えいご', de: 'Englisch', level: 'N5' },
  music: { id: 'music', jp: '音楽', ruby: '音楽[おんがく]', reading: 'おんがく', de: 'Musik', level: 'N5' },
  song: { id: 'song', jp: '歌', ruby: '歌[うた]', reading: 'うた', de: 'Lied', level: 'N5' },
  photo: { id: 'photo', jp: '写真', ruby: '写真[しゃしん]', reading: 'しゃしん', de: 'Foto', level: 'N5' },
  tokyo: { id: 'tokyo', jp: '東京', ruby: '東京[とうきょう]', reading: 'とうきょう', de: 'Tokio', level: 'N5' },
  kyoto: { id: 'kyoto', jp: '京都', ruby: '京都[きょうと]', reading: 'きょうと', de: 'Kyoto', level: 'N5' },
  osaka: { id: 'osaka', jp: '大阪', ruby: '大阪[おおさか]', reading: 'おおさか', de: 'Osaka', level: 'N5' },
  japan: { id: 'japan', jp: '日本', ruby: '日本[にほん]', reading: 'にほん', de: 'Japan', level: 'N5' },
  hotel: { id: 'hotel', jp: 'ホテル', ruby: 'ホテル', reading: 'ほてる', de: 'Hotel', level: 'N5' },
  room: { id: 'room', jp: '部屋', ruby: '部屋[へや]', reading: 'へや', de: 'Zimmer', level: 'N5' },
  window: { id: 'window', jp: '窓', ruby: '窓[まど]', reading: 'まど', de: 'Fenster', level: 'N5' },
  hands: { id: 'hands', jp: '手', ruby: '手[て]', reading: 'て', de: 'Hände', level: 'N5' },
  dishes: { id: 'dishes', jp: '皿', ruby: '皿[さら]', reading: 'さら', de: 'Geschirr/Teller', level: 'N5' },
  clothes: { id: 'clothes', jp: '服', ruby: '服[ふく]', reading: 'ふく', de: 'Kleidung', level: 'N5' },
  shoes: { id: 'shoes', jp: '靴', ruby: '靴[くつ]', reading: 'くつ', de: 'Schuhe', level: 'N5' },
  car: { id: 'car', jp: '車', ruby: '車[くるま]', reading: 'くるま', de: 'Auto', level: 'N5' },
  money: { id: 'money', jp: 'お金', ruby: 'お金[かね]', reading: 'おかね', de: 'Geld', level: 'N5' },
  wallet: { id: 'wallet', jp: '財布', ruby: '財布[さいふ]', reading: 'さいふ', de: 'Geldbeutel', level: 'N5' },
  key: { id: 'key', jp: '鍵', ruby: '鍵[かぎ]', reading: 'かぎ', de: 'Schlüssel', level: 'N5' },
  umbrella: { id: 'umbrella', jp: '傘', ruby: '傘[かさ]', reading: 'かさ', de: 'Regenschirm', level: 'N5' },
  phone: { id: 'phone', jp: '携帯', ruby: '携帯[けいたい]', reading: 'けいたい', de: 'Handy', level: 'N4' },
  homework: { id: 'homework', jp: '宿題', ruby: '宿題[しゅくだい]', reading: 'しゅくだい', de: 'Hausaufgabe', level: 'N5' },
  medicine: { id: 'medicine', jp: '薬', ruby: '薬[くすり]', reading: 'くすり', de: 'Medizin', level: 'N5' },
  travel: { id: 'travel', jp: '旅行', ruby: '旅行[りょこう]', reading: 'りょこう', de: 'Reise', level: 'N5' },
  meeting: { id: 'meeting', jp: '会議', ruby: '会議[かいぎ]', reading: 'かいぎ', de: 'Besprechung', level: 'N4' },
};

export const VOCAB_DICTIONARY: VocabItem[] = (() => {
  const byJp = new Map<string, VocabItem>();
  for (const item of [
    ...PLACE_ITEMS,
    ...TIME_ITEMS,
    ...Object.values(OBJ),
    ...CORE_VOCAB_LIST,
    ...CORE_VOCAB_EXTRA,
    ...JLPT_VOCAB,
  ]) {
    if (!byJp.has(item.jp)) byJp.set(item.jp, item);
  }
  return Array.from(byJp.values());
})();

export interface VocabListItem {
  jp: string;
  ruby: string;
  reading: string;
  de: string;
  level: VocabLevel;
}

/**
 * Every word counted in the vocabulary view. Must match `SHARED_VOCAB_LIST` in the Kanji-Trainer word
 * for word, otherwise the apps show different numbers; `vocabList.test.ts` checks this in both apps.
 */
export const FULL_VOCAB_LIST: VocabListItem[] = [
  ...VOCAB_DICTIONARY,
  ...KANJI_CARD_VOCAB.map(([jp, reading, de, level]) => ({ jp, ruby: toRuby(jp, reading), reading, de, level })),
];
