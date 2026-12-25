import { JlptLevel } from '../types/grammar';
import { AdjInput, VerbInput } from '../utils/japaneseConjugator';
import { CORE_VOCAB_LIST } from './coreVocab';
import { CORE_VOCAB_EXTRA } from './coreVocabExtra';

export interface VocabItem {
  id: string;
  jp: string;
  ruby: string;
  reading: string;
  de: string;
  level: JlptLevel;
}

export type ActionTag =
  | 'desirable'
  | 'plan'
  | 'habit'
  | 'skill'
  | 'experience'
  | 'tryable'
  | 'preparable'
  | 'accidental'
  | 'prohibitable'
  | 'requestable'
  | 'continuous'
  | 'must';

export interface ActionFrame {
  id: string;
  verb: VerbInput;
  particle: 'を' | 'に' | 'へ' | '';
  object?: VocabItem;
  infinitiveDe: string;
  presentDe: string;
  pastDe: string;
  level: JlptLevel;
  tags: ActionTag[];
  validPlaces: string[];
}

export type AdjTag = 'changeable' | 'observable' | 'positive' | 'negative';

export interface AdjFrame {
  id: string;
  adj: AdjInput;
  subject: VocabItem;
  de: string;
  level: JlptLevel;
  tags: AdjTag[];
}

export interface PassiveScenario {
  id: string;
  agentJp: string;
  agentRuby: string;
  agentKana: string;
  agentDe: string;
  verb: VerbInput;
  passiveDe: string;
}

export interface FavorScenario {
  id: string;
  giverJp: string;
  giverRuby: string;
  giverKana: string;
  giverDe: string;
  verb: VerbInput;
  objectJp: string;
  objectRuby: string;
  objectKana: string;
  favorDe: string;
}

export interface CausativeScenario {
  id: string;
  agentJp: string;
  agentRuby: string;
  agentKana: string;
  agentDe: string;
  objectJp: string;
  objectRuby: string;
  objectKana: string;
  verb: VerbInput;
  de: string;
}

export interface ComparisonPair {
  id: string;
  aJp: string;
  aRuby: string;
  aKana: string;
  aDe: string;
  bJp: string;
  bRuby: string;
  bKana: string;
  bDe: string;
  adjJp: string;
  adjRuby: string;
  adjKana: string;
  adjDe: string;
}

export interface ExistenceScenario {
  id: string;
  placeJp: string;
  placeRuby: string;
  placeKana: string;
  placeDe: string;
  subjectJp: string;
  subjectRuby: string;
  subjectKana: string;
  subjectDe: string;
  animate: boolean;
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
  { id: 'cinema', jp: '映画館', ruby: '映画館[えいがかん]', reading: 'えいがかん', de: 'Kino', level: 'N4' },
  { id: 'museum', jp: '美術館', ruby: '美術館[びじゅつかん]', reading: 'びじゅつかん', de: 'Kunstmuseum', level: 'N4' },
  { id: 'office', jp: '会社', ruby: '会社[かいしゃ]', reading: 'かいしゃ', de: 'Büro / Firma', level: 'N5' },
  { id: 'kitchen', jp: '台所', ruby: '台所[だいどころ]', reading: 'だいどころ', de: 'Küche', level: 'N5' },
  { id: 'university', jp: '大学', ruby: '大学[だいがく]', reading: 'だいがく', de: 'Universität', level: 'N5' },
  { id: 'beach', jp: '海', ruby: '海[うみ]', reading: 'うみ', de: 'Meer', level: 'N5' },
  { id: 'mountain', jp: '山', ruby: '山[やま]', reading: 'やま', de: 'Berg', level: 'N5' },
  { id: 'hotel', jp: 'ホテル', ruby: 'ホテル', reading: 'ほてる', de: 'Hotel', level: 'N4' },
  { id: 'department_store', jp: 'デパート', ruby: 'デパート', reading: 'でぱーと', de: 'Kaufhaus', level: 'N5' },
  { id: 'pool', jp: 'プール', ruby: 'プール', reading: 'ぷーる', de: 'Schwimmbad', level: 'N5' },
  { id: 'convenience_store', jp: 'コンビニ', ruby: 'コンビニ', reading: 'こんびに', de: 'Convenience Store', level: 'N5' },
];

export const PLACE_BY_ID = new Map<string, VocabItem>(PLACE_ITEMS.map((p) => [p.id, p]));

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

const V = {
  taberu: { dict: '食べる', kana: 'たべる', ruby: '食[た]べる', verbClass: 'ichidan' } as VerbInput,
  nomu: { dict: '飲む', kana: 'のむ', ruby: '飲[の]む', verbClass: 'godan' } as VerbInput,
  yomu: { dict: '読む', kana: 'よむ', ruby: '読[よ]む', verbClass: 'godan' } as VerbInput,
  miru: { dict: '見る', kana: 'みる', ruby: '見[み]る', verbClass: 'ichidan' } as VerbInput,
  kaku: { dict: '書く', kana: 'かく', ruby: '書[か]く', verbClass: 'godan' } as VerbInput,
  kau: { dict: '買う', kana: 'かう', ruby: '買[か]う', verbClass: 'godan' } as VerbInput,
  benkyou: { dict: '勉強する', kana: 'べんきょうする', ruby: '勉強[べんきょう]する', verbClass: 'suru' } as VerbInput,
  renshuu: { dict: '練習する', kana: 'れんしゅうする', ruby: '練習[れんしゅう]する', verbClass: 'suru' } as VerbInput,
  iku: { dict: '行く', kana: 'いく', ruby: '行[い]く', verbClass: 'godan' } as VerbInput,
  kuru: { dict: '来る', kana: 'くる', ruby: '来[く]る', verbClass: 'kuru' } as VerbInput,
  hanasu: { dict: '話す', kana: 'はなす', ruby: '話[はな]す', verbClass: 'godan' } as VerbInput,
  kiku: { dict: '聞く', kana: 'きく', ruby: '聞[き]く', verbClass: 'godan' } as VerbInput,
  toru: { dict: '撮る', kana: 'とる', ruby: '撮[と]る', verbClass: 'godan' } as VerbInput,
  oyogu: { dict: '泳ぐ', kana: 'およぐ', ruby: '泳[およ]ぐ', verbClass: 'godan' } as VerbInput,
  okiru: { dict: '起きる', kana: 'おきる', ruby: '起[お]きる', verbClass: 'ichidan' } as VerbInput,
  neru: { dict: '寝る', kana: 'ねる', ruby: '寝[ね]る', verbClass: 'ichidan' } as VerbInput,
  kaeru: { dict: '帰る', kana: 'かえる', ruby: '帰[かえ]る', verbClass: 'godan' } as VerbInput,
  matsu: { dict: '待つ', kana: 'まつ', ruby: '待[ま]つ', verbClass: 'godan' } as VerbInput,
  wasureru: { dict: '忘れる', kana: 'わすれる', ruby: '忘[わす]れる', verbClass: 'ichidan' } as VerbInput,
  yoyaku: { dict: '予約する', kana: 'よやくする', ruby: '予約[よやく]する', verbClass: 'suru' } as VerbInput,
  nakusu: { dict: 'なくす', kana: 'なくす', ruby: 'なくす', verbClass: 'godan' } as VerbInput,
  otosu: { dict: '落とす', kana: 'おとす', ruby: '落[お]とす', verbClass: 'godan' } as VerbInput,
  okureru: { dict: '遅れる', kana: 'おくれる', ruby: '遅[おく]れる', verbClass: 'ichidan' } as VerbInput,
  homeru: { dict: 'ほめる', kana: 'ほめる', ruby: 'ほめる', verbClass: 'ichidan' } as VerbInput,
  shikaru: { dict: '叱る', kana: 'しかる', ruby: '叱[しか]る', verbClass: 'godan' } as VerbInput,
  warau: { dict: '笑う', kana: 'わらう', ruby: '笑[わら]う', verbClass: 'godan' } as VerbInput,
  yobu: { dict: '呼ぶ', kana: 'よぶ', ruby: '呼[よ]ぶ', verbClass: 'godan' } as VerbInput,
  sasou: { dict: '誘う', kana: 'さそう', ruby: '誘[さそ]う', verbClass: 'godan' } as VerbInput,
  tetsudau: { dict: '手伝う', kana: 'てつだう', ruby: '手伝[てつだ]う', verbClass: 'godan' } as VerbInput,
  oshieru: { dict: '教える', kana: 'おしえる', ruby: '教[おし]える', verbClass: 'ichidan' } as VerbInput,
  kasu: { dict: '貸す', kana: 'かす', ruby: '貸[か]す', verbClass: 'godan' } as VerbInput,
  kariru: { dict: '借りる', kana: 'かりる', ruby: '借[か]りる', verbClass: 'ichidan' } as VerbInput,
  tsukuru: { dict: '作る', kana: 'つくる', ruby: '作[つく]る', verbClass: 'godan' } as VerbInput,
  arau: { dict: '洗う', kana: 'あらう', ruby: '洗[あら]う', verbClass: 'godan' } as VerbInput,
  souji: { dict: '掃除する', kana: 'そうじする', ruby: '掃除[そうじ]する', verbClass: 'suru' } as VerbInput,
  sentaku: { dict: '洗濯する', kana: 'せんたくする', ruby: '洗濯[せんたく]する', verbClass: 'suru' } as VerbInput,
  aruku: { dict: '歩く', kana: 'あるく', ruby: '歩[ある]く', verbClass: 'godan' } as VerbInput,
  hashiru: { dict: '走る', kana: 'はしる', ruby: '走[はし]る', verbClass: 'godan' } as VerbInput,
  utau: { dict: '歌う', kana: 'うたう', ruby: '歌[うた]う', verbClass: 'godan' } as VerbInput,
  okuru: { dict: '送る', kana: 'おくる', ruby: '送[おく]る', verbClass: 'godan' } as VerbInput,
  harau: { dict: '払う', kana: 'はらう', ruby: '払[はら]う', verbClass: 'godan' } as VerbInput,
  junbi: { dict: '準備する', kana: 'じゅんびする', ruby: '準備[じゅんび]する', verbClass: 'suru' } as VerbInput,
  unten: { dict: '運転する', kana: 'うんてんする', ruby: '運転[うんてん]する', verbClass: 'suru' } as VerbInput,
  undou: { dict: '運動する', kana: 'うんどうする', ruby: '運動[うんどう]する', verbClass: 'suru' } as VerbInput,
  akeru: { dict: '開ける', kana: 'あける', ruby: '開[あ]ける', verbClass: 'ichidan' } as VerbInput,
  shimeru: { dict: '閉める', kana: 'しめる', ruby: '閉[し]める', verbClass: 'ichidan' } as VerbInput,
  hataraku: { dict: '働く', kana: 'はたらく', ruby: '働[はたら]く', verbClass: 'godan' } as VerbInput,
  yasumu: { dict: '休む', kana: 'やすむ', ruby: '休[やす]む', verbClass: 'godan' } as VerbInput,
  sanpo: { dict: '散歩する', kana: 'さんぽする', ruby: '散歩[さんぽ]する', verbClass: 'suru' } as VerbInput,
  kaimono: { dict: '買い物する', kana: 'かいものする', ruby: '買[か]い物[もの]する', verbClass: 'suru' } as VerbInput,
  tsukau: { dict: '使う', kana: 'つかう', ruby: '使[つか]う', verbClass: 'godan' } as VerbInput,
  motsu: { dict: '持つ', kana: 'もつ', ruby: '持[も]つ', verbClass: 'godan' } as VerbInput,
  naosu: { dict: '直す', kana: 'なおす', ruby: '直[なお]す', verbClass: 'godan' } as VerbInput,
  setsumei: { dict: '説明する', kana: 'せつめいする', ruby: '説明[せつめい]する', verbClass: 'suru' } as VerbInput,
  chokin: { dict: '貯金する', kana: 'ちょきんする', ruby: '貯金[ちょきん]する', verbClass: 'suru' } as VerbInput,
  denwa: { dict: '電話する', kana: 'でんわする', ruby: '電話[でんわ]する', verbClass: 'suru' } as VerbInput,
};

const OBJ: Record<string, VocabItem> = {
  ramen: { id: 'ramen', jp: 'ラーメン', ruby: 'ラーメン', reading: 'らーめん', de: 'Ramen', level: 'N5' },
  sushi: { id: 'sushi', jp: '寿司', ruby: '寿司[すし]', reading: 'すし', de: 'Sushi', level: 'N5' },
  curry: { id: 'curry', jp: 'カレー', ruby: 'カレー', reading: 'かれー', de: 'Curry', level: 'N5' },
  bread: { id: 'bread', jp: 'パン', ruby: 'パン', reading: 'ぱん', de: 'Brot', level: 'N5' },
  salad: { id: 'salad', jp: 'サラダ', ruby: 'サラダ', reading: 'さらだ', de: 'Salat', level: 'N5' },
  cake: { id: 'cake', jp: 'ケーキ', ruby: 'ケーキ', reading: 'けーき', de: 'Kuchen', level: 'N5' },
  coffee: { id: 'coffee', jp: 'コーヒー', ruby: 'コーヒー', reading: 'こーひー', de: 'Kaffee', level: 'N5' },
  tea: { id: 'tea', jp: 'お茶', ruby: 'お茶[おちゃ]', reading: 'おちゃ', de: 'Tee', level: 'N5' },
  water: { id: 'water', jp: '水', ruby: '水[みず]', reading: 'みず', de: 'Wasser', level: 'N5' },
  milk: { id: 'milk', jp: '牛乳', ruby: '牛乳[ぎゅうにゅう]', reading: 'ぎゅうにゅう', de: 'Milch', level: 'N5' },
  juice: { id: 'juice', jp: 'ジュース', ruby: 'ジュース', reading: 'じゅーす', de: 'Saft', level: 'N5' },
  dinner: { id: 'dinner', jp: '晩ごはん', ruby: '晩[ばん]ごはん', reading: 'ばんごはん', de: 'Abendessen', level: 'N5' },
  vegetables: { id: 'vegetables', jp: '野菜', ruby: '野菜[やさい]', reading: 'やさい', de: 'Gemüse', level: 'N5' },
  book: { id: 'book', jp: '本', ruby: '本[ほん]', reading: 'ほん', de: 'Buch', level: 'N5' },
  newspaper: { id: 'newspaper', jp: '新聞', ruby: '新聞[しんぶん]', reading: 'しんぶん', de: 'Zeitung', level: 'N5' },
  magazine: { id: 'magazine', jp: '雑誌', ruby: '雑誌[ざっし]', reading: 'ざっし', de: 'Zeitschrift', level: 'N5' },
  kanji: { id: 'kanji', jp: '漢字', ruby: '漢字[かんじ]', reading: 'かんじ', de: 'Kanji', level: 'N4' },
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
  hotel: { id: 'hotel', jp: 'ホテル', ruby: 'ホテル', reading: 'ほてる', de: 'Hotel', level: 'N4' },
  room: { id: 'room', jp: '部屋', ruby: '部屋[へや]', reading: 'へや', de: 'Zimmer', level: 'N5' },
  window: { id: 'window', jp: '窓', ruby: '窓[まど]', reading: 'まど', de: 'Fenster', level: 'N5' },
  hands: { id: 'hands', jp: '手', ruby: '手[て]', reading: 'て', de: 'Hände', level: 'N5' },
  dishes: { id: 'dishes', jp: '皿', ruby: '皿[さら]', reading: 'さら', de: 'Geschirr/Teller', level: 'N5' },
  clothes: { id: 'clothes', jp: '服', ruby: '服[ふく]', reading: 'ふく', de: 'Kleidung', level: 'N5' },
  shoes: { id: 'shoes', jp: '靴', ruby: '靴[くつ]', reading: 'くつ', de: 'Schuhe', level: 'N5' },
  car: { id: 'car', jp: '車', ruby: '車[くるま]', reading: 'くるま', de: 'Auto', level: 'N5' },
  money: { id: 'money', jp: 'お金', ruby: 'お金[おかね]', reading: 'おかね', de: 'Geld', level: 'N5' },
  wallet: { id: 'wallet', jp: '財布', ruby: '財布[さいふ]', reading: 'さいふ', de: 'Geldbeutel', level: 'N4' },
  key: { id: 'key', jp: '鍵', ruby: '鍵[かぎ]', reading: 'かぎ', de: 'Schlüssel', level: 'N4' },
  umbrella: { id: 'umbrella', jp: '傘', ruby: '傘[かさ]', reading: 'かさ', de: 'Regenschirm', level: 'N5' },
  phone: { id: 'phone', jp: '携帯', ruby: '携帯[けいたい]', reading: 'けいたい', de: 'Handy', level: 'N4' },
  homework: { id: 'homework', jp: '宿題', ruby: '宿題[しゅくだい]', reading: 'しゅくだい', de: 'Hausaufgabe', level: 'N5' },
  medicine: { id: 'medicine', jp: '薬', ruby: '薬[くすり]', reading: 'くすり', de: 'Medizin', level: 'N4' },
  travel: { id: 'travel', jp: '旅行', ruby: '旅行[りょこう]', reading: 'りょこう', de: 'Reise', level: 'N5' },
  meeting: { id: 'meeting', jp: '会議', ruby: '会議[かいぎ]', reading: 'かいぎ', de: 'Besprechung', level: 'N4' },
};

export const ACTION_FRAMES: ActionFrame[] = [
  // Essen & Trinken
  { id: 'eat-ramen', verb: V.taberu, particle: 'を', object: OBJ.ramen, infinitiveDe: 'Ramen essen', presentDe: 'esse Ramen', pastDe: 'habe Ramen gegessen', level: 'N5', tags: ['desirable', 'plan', 'experience', 'tryable', 'continuous'], validPlaces: ['restaurant'] },
  { id: 'eat-sushi', verb: V.taberu, particle: 'を', object: OBJ.sushi, infinitiveDe: 'Sushi essen', presentDe: 'esse Sushi', pastDe: 'habe Sushi gegessen', level: 'N5', tags: ['desirable', 'plan', 'experience', 'tryable', 'continuous'], validPlaces: ['restaurant'] },
  { id: 'eat-curry', verb: V.taberu, particle: 'を', object: OBJ.curry, infinitiveDe: 'Curry essen', presentDe: 'esse Curry', pastDe: 'habe Curry gegessen', level: 'N5', tags: ['desirable', 'plan', 'experience', 'tryable', 'continuous'], validPlaces: ['restaurant', 'kitchen'] },
  { id: 'eat-bread', verb: V.taberu, particle: 'を', object: OBJ.bread, infinitiveDe: 'Brot essen', presentDe: 'esse Brot', pastDe: 'habe Brot gegessen', level: 'N5', tags: ['desirable', 'habit', 'continuous'], validPlaces: ['kitchen', 'cafe'] },
  { id: 'eat-salad', verb: V.taberu, particle: 'を', object: OBJ.salad, infinitiveDe: 'Salat essen', presentDe: 'esse Salat', pastDe: 'habe Salat gegessen', level: 'N5', tags: ['desirable', 'habit', 'must'], validPlaces: ['restaurant', 'kitchen'] },
  { id: 'eat-cake', verb: V.taberu, particle: 'を', object: OBJ.cake, infinitiveDe: 'Kuchen essen', presentDe: 'esse Kuchen', pastDe: 'habe Kuchen gegessen', level: 'N5', tags: ['desirable', 'tryable', 'continuous'], validPlaces: ['cafe', 'restaurant'] },
  { id: 'eat-veg', verb: V.taberu, particle: 'を', object: OBJ.vegetables, infinitiveDe: 'Gemüse essen', presentDe: 'esse Gemüse', pastDe: 'habe Gemüse gegessen', level: 'N5', tags: ['habit', 'must', 'tryable'], validPlaces: ['kitchen', 'restaurant'] },
  { id: 'cook-dinner', verb: V.tsukuru, particle: 'を', object: OBJ.dinner, infinitiveDe: 'Abendessen kochen', presentDe: 'koche Abendessen', pastDe: 'habe Abendessen gekocht', level: 'N5', tags: ['desirable', 'plan', 'habit', 'preparable', 'continuous'], validPlaces: ['kitchen'] },
  { id: 'cook-curry', verb: V.tsukuru, particle: 'を', object: OBJ.curry, infinitiveDe: 'Curry kochen', presentDe: 'koche Curry', pastDe: 'habe Curry gekocht', level: 'N5', tags: ['desirable', 'plan', 'tryable', 'skill'], validPlaces: ['kitchen'] },
  { id: 'drink-coffee', verb: V.nomu, particle: 'を', object: OBJ.coffee, infinitiveDe: 'Kaffee trinken', presentDe: 'trinke Kaffee', pastDe: 'habe Kaffee getrunken', level: 'N5', tags: ['desirable', 'habit', 'continuous', 'tryable'], validPlaces: ['cafe', 'restaurant', 'room', 'office'] },
  { id: 'drink-tea', verb: V.nomu, particle: 'を', object: OBJ.tea, infinitiveDe: 'Tee trinken', presentDe: 'trinke Tee', pastDe: 'habe Tee getrunken', level: 'N5', tags: ['desirable', 'habit', 'continuous', 'tryable'], validPlaces: ['cafe', 'restaurant', 'room'] },
  { id: 'drink-water', verb: V.nomu, particle: 'を', object: OBJ.water, infinitiveDe: 'Wasser trinken', presentDe: 'trinke Wasser', pastDe: 'habe Wasser getrunken', level: 'N5', tags: ['habit', 'must', 'requestable', 'continuous'], validPlaces: ['room', 'park', 'office'] },
  { id: 'drink-milk', verb: V.nomu, particle: 'を', object: OBJ.milk, infinitiveDe: 'Milch trinken', presentDe: 'trinke Milch', pastDe: 'habe Milch getrunken', level: 'N5', tags: ['habit', 'desirable'], validPlaces: ['kitchen', 'room'] },
  { id: 'drink-juice', verb: V.nomu, particle: 'を', object: OBJ.juice, infinitiveDe: 'Saft trinken', presentDe: 'trinke Saft', pastDe: 'habe Saft getrunken', level: 'N5', tags: ['desirable', 'continuous'], validPlaces: ['cafe', 'park', 'room'] },
  { id: 'take-medicine', verb: V.nomu, particle: 'を', object: OBJ.medicine, infinitiveDe: 'Medizin nehmen', presentDe: 'nehme Medizin', pastDe: 'habe Medizin genommen', level: 'N4', tags: ['must', 'habit'], validPlaces: ['room', 'hospital'] },

  // Lesen, Lernen & Arbeit
  { id: 'read-book', verb: V.yomu, particle: 'を', object: OBJ.book, infinitiveDe: 'ein Buch lesen', presentDe: 'lese ein Buch', pastDe: 'habe ein Buch gelesen', level: 'N5', tags: ['desirable', 'plan', 'habit', 'continuous', 'preparable'], validPlaces: ['library', 'cafe', 'room', 'park'] },
  { id: 'read-newspaper', verb: V.yomu, particle: 'を', object: OBJ.newspaper, infinitiveDe: 'Zeitung lesen', presentDe: 'lese Zeitung', pastDe: 'habe Zeitung gelesen', level: 'N5', tags: ['habit', 'continuous', 'plan'], validPlaces: ['cafe', 'room', 'library'] },
  { id: 'read-magazine', verb: V.yomu, particle: 'を', object: OBJ.magazine, infinitiveDe: 'eine Zeitschrift lesen', presentDe: 'lese eine Zeitschrift', pastDe: 'habe eine Zeitschrift gelesen', level: 'N5', tags: ['desirable', 'continuous', 'tryable'], validPlaces: ['cafe', 'bookstore', 'library'] },
  { id: 'read-kanji', verb: V.yomu, particle: 'を', object: OBJ.kanji, infinitiveDe: 'Kanji lesen', presentDe: 'lese Kanji', pastDe: 'habe Kanji gelesen', level: 'N4', tags: ['skill', 'habit', 'must'], validPlaces: ['library', 'school', 'room', 'university'] },
  { id: 'write-letter', verb: V.kaku, particle: 'を', object: OBJ.letter, infinitiveDe: 'einen Brief schreiben', presentDe: 'schreibe einen Brief', pastDe: 'habe einen Brief geschrieben', level: 'N5', tags: ['desirable', 'plan', 'habit', 'continuous', 'preparable'], validPlaces: ['room', 'cafe', 'library'] },
  { id: 'write-email', verb: V.okuru, particle: 'を', object: OBJ.email, infinitiveDe: 'eine E-Mail schicken', presentDe: 'schicke eine E-Mail', pastDe: 'habe eine E-Mail geschickt', level: 'N5', tags: ['plan', 'must', 'preparable', 'requestable'], validPlaces: ['office', 'room', 'cafe'] },
  { id: 'write-report', verb: V.kaku, particle: 'を', object: OBJ.report, infinitiveDe: 'einen Bericht schreiben', presentDe: 'schreibe einen Bericht', pastDe: 'habe einen Bericht geschrieben', level: 'N4', tags: ['preparable', 'must', 'plan', 'continuous'], validPlaces: ['library', 'room', 'school', 'office'] },
  { id: 'study-jp', verb: V.benkyou, particle: 'を', object: OBJ.japanese, infinitiveDe: 'Japanisch lernen', presentDe: 'lerne Japanisch', pastDe: 'habe Japanisch gelernt', level: 'N5', tags: ['desirable', 'plan', 'habit', 'skill', 'must', 'continuous'], validPlaces: ['library', 'school', 'room', 'cafe', 'university'] },
  { id: 'study-kanji', verb: V.benkyou, particle: 'を', object: OBJ.kanji, infinitiveDe: 'Kanji lernen', presentDe: 'lerne Kanji', pastDe: 'habe Kanji gelernt', level: 'N4', tags: ['desirable', 'plan', 'habit', 'skill', 'must', 'continuous'], validPlaces: ['library', 'school', 'room', 'cafe'] },
  { id: 'practice-jp', verb: V.renshuu, particle: 'を', object: OBJ.japanese, infinitiveDe: 'Japanisch üben', presentDe: 'übe Japanisch', pastDe: 'habe Japanisch geübt', level: 'N4', tags: ['desirable', 'plan', 'habit', 'must', 'continuous'], validPlaces: ['school', 'room', 'cafe', 'university'] },
  { id: 'speak-jp', verb: V.hanasu, particle: 'を', object: OBJ.japanese, infinitiveDe: 'Japanisch sprechen', presentDe: 'spreche Japanisch', pastDe: 'habe Japanisch gesprochen', level: 'N5', tags: ['skill', 'habit', 'desirable', 'tryable'], validPlaces: ['school', 'cafe', 'university'] },
  { id: 'speak-en', verb: V.hanasu, particle: 'を', object: OBJ.english, infinitiveDe: 'Englisch sprechen', presentDe: 'spreche Englisch', pastDe: 'habe Englisch gesprochen', level: 'N5', tags: ['skill', 'habit', 'tryable'], validPlaces: ['school', 'office', 'airport'] },
  { id: 'work-office', verb: V.hataraku, particle: '', infinitiveDe: 'arbeiten', presentDe: 'arbeite', pastDe: 'habe gearbeitet', level: 'N5', tags: ['plan', 'habit', 'must', 'continuous'], validPlaces: ['office'] },
  { id: 'prepare-meeting', verb: V.junbi, particle: 'を', object: OBJ.meeting, infinitiveDe: 'eine Besprechung vorbereiten', presentDe: 'bereite eine Besprechung vor', pastDe: 'habe eine Besprechung vorbereitet', level: 'N4', tags: ['preparable', 'must', 'plan'], validPlaces: ['office'] },
  { id: 'do-homework', verb: V.kaku, particle: 'を', object: OBJ.homework, infinitiveDe: 'Hausaufgaben machen', presentDe: 'mache Hausaufgaben', pastDe: 'habe Hausaufgaben gemacht', level: 'N5', tags: ['must', 'plan', 'preparable', 'continuous'], validPlaces: ['room', 'library', 'school'] },

  // Einkaufen & Alltag
  { id: 'buy-book', verb: V.kau, particle: 'を', object: OBJ.book, infinitiveDe: 'ein Buch kaufen', presentDe: 'kaufe ein Buch', pastDe: 'habe ein Buch gekauft', level: 'N5', tags: ['desirable', 'plan', 'preparable'], validPlaces: ['bookstore', 'department_store'] },
  { id: 'buy-ticket', verb: V.kau, particle: 'を', object: OBJ.ticket, infinitiveDe: 'ein Ticket kaufen', presentDe: 'kaufe ein Ticket', pastDe: 'habe ein Ticket gekauft', level: 'N4', tags: ['preparable', 'must', 'plan'], validPlaces: ['station', 'airport', 'cinema'] },
  { id: 'buy-bread', verb: V.kau, particle: 'を', object: OBJ.bread, infinitiveDe: 'Brot kaufen', presentDe: 'kaufe Brot', pastDe: 'habe Brot gekauft', level: 'N5', tags: ['plan', 'must', 'preparable'], validPlaces: ['supermarket', 'convenience_store'] },
  { id: 'buy-clothes', verb: V.kau, particle: 'を', object: OBJ.clothes, infinitiveDe: 'Kleidung kaufen', presentDe: 'kaufe Kleidung', pastDe: 'habe Kleidung gekauft', level: 'N5', tags: ['desirable', 'plan', 'tryable'], validPlaces: ['department_store'] },
  { id: 'buy-shoes', verb: V.kau, particle: 'を', object: OBJ.shoes, infinitiveDe: 'Schuhe kaufen', presentDe: 'kaufe Schuhe', pastDe: 'habe Schuhe gekauft', level: 'N5', tags: ['desirable', 'plan'], validPlaces: ['department_store'] },
  { id: 'go-shopping', verb: V.kaimono, particle: '', infinitiveDe: 'einkaufen gehen', presentDe: 'kaufe ein', pastDe: 'habe eingekauft', level: 'N5', tags: ['desirable', 'plan', 'habit', 'continuous'], validPlaces: ['supermarket', 'department_store', 'convenience_store'] },
  { id: 'save-money', verb: V.chokin, particle: 'を', object: OBJ.money, infinitiveDe: 'Geld sparen', presentDe: 'spare Geld', pastDe: 'habe Geld gespart', level: 'N4', tags: ['plan', 'habit', 'must'], validPlaces: ['bank'] },
  { id: 'pay-money', verb: V.harau, particle: 'を', object: OBJ.money, infinitiveDe: 'Geld bezahlen', presentDe: 'bezahle', pastDe: 'habe bezahlt', level: 'N4', tags: ['must', 'requestable'], validPlaces: ['supermarket', 'restaurant', 'convenience_store'] },
  { id: 'clean-room', verb: V.souji, particle: 'を', object: OBJ.room, infinitiveDe: 'das Zimmer putzen', presentDe: 'putze das Zimmer', pastDe: 'habe das Zimmer geputzt', level: 'N5', tags: ['must', 'habit', 'plan', 'preparable', 'continuous'], validPlaces: ['room'] },
  { id: 'wash-hands', verb: V.arau, particle: 'を', object: OBJ.hands, infinitiveDe: 'die Hände waschen', presentDe: 'wasche die Hände', pastDe: 'habe die Hände gewaschen', level: 'N5', tags: ['habit', 'must', 'requestable'], validPlaces: ['kitchen', 'room'] },
  { id: 'wash-dishes', verb: V.arau, particle: 'を', object: OBJ.dishes, infinitiveDe: 'Geschirr spülen', presentDe: 'spüle Geschirr', pastDe: 'habe Geschirr gespült', level: 'N5', tags: ['must', 'habit', 'requestable'], validPlaces: ['kitchen'] },
  { id: 'do-laundry', verb: V.sentaku, particle: '', infinitiveDe: 'Wäsche waschen', presentDe: 'wasche Wäsche', pastDe: 'habe Wäsche gewaschen', level: 'N5', tags: ['must', 'habit', 'plan'], validPlaces: [] },
  { id: 'open-window', verb: V.akeru, particle: 'を', object: OBJ.window, infinitiveDe: 'das Fenster öffnen', presentDe: 'öffne das Fenster', pastDe: 'habe das Fenster geöffnet', level: 'N5', tags: ['requestable', 'preparable', 'tryable'], validPlaces: ['room', 'school'] },
  { id: 'close-window', verb: V.shimeru, particle: 'を', object: OBJ.window, infinitiveDe: 'das Fenster schließen', presentDe: 'schließe das Fenster', pastDe: 'habe das Fenster geschlossen', level: 'N5', tags: ['requestable', 'must', 'preparable'], validPlaces: ['room', 'school'] },

  // Freizeit, Sport & Reisen
  { id: 'watch-movie', verb: V.miru, particle: 'を', object: OBJ.movie, infinitiveDe: 'einen Film sehen', presentDe: 'sehe einen Film', pastDe: 'habe einen Film gesehen', level: 'N5', tags: ['desirable', 'plan', 'experience', 'continuous'], validPlaces: ['cinema', 'room'] },
  { id: 'listen-music', verb: V.kiku, particle: 'を', object: OBJ.music, infinitiveDe: 'Musik hören', presentDe: 'höre Musik', pastDe: 'habe Musik gehört', level: 'N5', tags: ['desirable', 'habit', 'continuous'], validPlaces: ['room', 'park'] },
  { id: 'sing-song', verb: V.utau, particle: 'を', object: OBJ.song, infinitiveDe: 'ein Lied singen', presentDe: 'singe ein Lied', pastDe: 'habe ein Lied gesungen', level: 'N5', tags: ['desirable', 'skill', 'tryable', 'continuous'], validPlaces: ['room'] },
  { id: 'take-photo', verb: V.toru, particle: 'を', object: OBJ.photo, infinitiveDe: 'ein Foto machen', presentDe: 'mache ein Foto', pastDe: 'habe ein Foto gemacht', level: 'N5', tags: ['desirable', 'tryable', 'prohibitable', 'requestable'], validPlaces: ['park', 'station', 'museum', 'beach', 'mountain'] },
  { id: 'swim', verb: V.oyogu, particle: '', infinitiveDe: 'schwimmen', presentDe: 'schwimme', pastDe: 'bin geschwommen', level: 'N5', tags: ['skill', 'desirable', 'experience', 'habit'], validPlaces: ['pool', 'beach'] },
  { id: 'walk-park', verb: V.sanpo, particle: '', infinitiveDe: 'spazieren gehen', presentDe: 'gehe spazieren', pastDe: 'bin spazieren gegangen', level: 'N5', tags: ['desirable', 'habit', 'plan', 'continuous'], validPlaces: ['park', 'beach'] },
  { id: 'exercise', verb: V.undou, particle: '', infinitiveDe: 'Sport machen', presentDe: 'mache Sport', pastDe: 'habe Sport gemacht', level: 'N4', tags: ['desirable', 'habit', 'must', 'plan'], validPlaces: ['park'] },
  { id: 'run', verb: V.hashiru, particle: '', infinitiveDe: 'joggen / rennen', presentDe: 'laufe', pastDe: 'bin gelaufen', level: 'N5', tags: ['habit', 'skill', 'continuous', 'desirable'], validPlaces: ['park'] },
  { id: 'drive-car', verb: V.unten, particle: 'を', object: OBJ.car, infinitiveDe: 'Auto fahren', presentDe: 'fahre Auto', pastDe: 'bin Auto gefahren', level: 'N4', tags: ['skill', 'experience', 'tryable', 'prohibitable'], validPlaces: [] },
  { id: 'go-tokyo', verb: V.iku, particle: 'へ', object: OBJ.tokyo, infinitiveDe: 'nach Tokio fahren', presentDe: 'fahre nach Tokio', pastDe: 'bin nach Tokio gefahren', level: 'N5', tags: ['desirable', 'plan', 'experience', 'tryable'], validPlaces: [] },
  { id: 'go-kyoto', verb: V.iku, particle: 'へ', object: OBJ.kyoto, infinitiveDe: 'nach Kyoto fahren', presentDe: 'fahre nach Kyoto', pastDe: 'bin nach Kyoto gefahren', level: 'N5', tags: ['desirable', 'plan', 'experience', 'tryable'], validPlaces: [] },
  { id: 'go-osaka', verb: V.iku, particle: 'へ', object: OBJ.osaka, infinitiveDe: 'nach Osaka fahren', presentDe: 'fahre nach Osaka', pastDe: 'bin nach Osaka gefahren', level: 'N5', tags: ['desirable', 'plan', 'experience', 'tryable'], validPlaces: [] },
  { id: 'go-japan', verb: V.iku, particle: 'へ', object: OBJ.japan, infinitiveDe: 'nach Japan reisen', presentDe: 'reise nach Japan', pastDe: 'bin nach Japan gereist', level: 'N5', tags: ['desirable', 'plan', 'experience', 'tryable'], validPlaces: [] },
  { id: 'reserve-hotel', verb: V.yoyaku, particle: 'を', object: OBJ.hotel, infinitiveDe: 'ein Hotel reservieren', presentDe: 'reserviere ein Hotel', pastDe: 'habe ein Hotel reserviert', level: 'N4', tags: ['preparable', 'must', 'plan'], validPlaces: [] },
  { id: 'prepare-trip', verb: V.junbi, particle: 'を', object: OBJ.travel, infinitiveDe: 'die Reise vorbereiten', presentDe: 'bereite die Reise vor', pastDe: 'habe die Reise vorbereitet', level: 'N4', tags: ['preparable', 'must', 'plan'], validPlaces: ['room'] },
  { id: 'come-home', verb: V.kuru, particle: '', infinitiveDe: 'kommen', presentDe: 'komme', pastDe: 'bin gekommen', level: 'N5', tags: ['requestable', 'must'], validPlaces: [] },
  { id: 'wake-up', verb: V.okiru, particle: '', infinitiveDe: 'aufstehen', presentDe: 'stehe auf', pastDe: 'bin aufgestanden', level: 'N5', tags: ['habit', 'must', 'requestable'], validPlaces: ['room'] },
  { id: 'sleep', verb: V.neru, particle: '', infinitiveDe: 'schlafen', presentDe: 'schlafe', pastDe: 'habe geschlafen', level: 'N5', tags: ['desirable', 'habit', 'must'], validPlaces: ['room', 'hotel'] },
  { id: 'rest', verb: V.yasumu, particle: '', infinitiveDe: 'sich ausruhen', presentDe: 'ruhe mich aus', pastDe: 'habe mich ausgeruht', level: 'N5', tags: ['desirable', 'must', 'requestable'], validPlaces: ['room', 'park', 'hotel'] },
  { id: 'return-home', verb: V.kaeru, particle: '', infinitiveDe: 'nach Hause gehen', presentDe: 'gehe nach Hause', pastDe: 'bin nach Hause gegangen', level: 'N5', tags: ['plan', 'must', 'requestable'], validPlaces: [] },
  { id: 'wait', verb: V.matsu, particle: '', infinitiveDe: 'warten', presentDe: 'warte', pastDe: 'habe gewartet', level: 'N5', tags: ['requestable', 'must'], validPlaces: ['station', 'cafe', 'park', 'airport', 'hospital'] },
  { id: 'walk-to-station', verb: V.aruku, particle: '', infinitiveDe: 'zu Fuß gehen', presentDe: 'gehe zu Fuß', pastDe: 'bin zu Fuß gegangen', level: 'N5', tags: ['habit', 'plan', 'continuous'], validPlaces: ['park'] },

  // Strictly accidental / prohibitable — NEVER desirable, plan, tryable, or preparable!
  { id: 'forget-wallet', verb: V.wasureru, particle: 'を', object: OBJ.wallet, infinitiveDe: 'den Geldbeutel vergessen', presentDe: 'vergesse den Geldbeutel', pastDe: 'habe den Geldbeutel vergessen', level: 'N4', tags: ['accidental', 'prohibitable'], validPlaces: [] },
  { id: 'lose-key', verb: V.nakusu, particle: 'を', object: OBJ.key, infinitiveDe: 'den Schlüssel verlieren', presentDe: 'verliere den Schlüssel', pastDe: 'habe den Schlüssel verloren', level: 'N4', tags: ['accidental', 'prohibitable'], validPlaces: [] },
  { id: 'forget-ticket', verb: V.wasureru, particle: 'を', object: OBJ.ticket, infinitiveDe: 'das Ticket vergessen', presentDe: 'vergesse das Ticket', pastDe: 'habe das Ticket vergessen', level: 'N4', tags: ['accidental', 'prohibitable'], validPlaces: [] },
  { id: 'forget-umbrella', verb: V.wasureru, particle: 'を', object: OBJ.umbrella, infinitiveDe: 'den Regenschirm vergessen', presentDe: 'vergesse den Regenschirm', pastDe: 'habe den Regenschirm vergessen', level: 'N4', tags: ['accidental', 'prohibitable'], validPlaces: [] },
  { id: 'forget-homework', verb: V.wasureru, particle: 'を', object: OBJ.homework, infinitiveDe: 'die Hausaufgaben vergessen', presentDe: 'vergesse die Hausaufgaben', pastDe: 'habe die Hausaufgaben vergessen', level: 'N4', tags: ['accidental', 'prohibitable'], validPlaces: [] },
  { id: 'drop-phone', verb: V.otosu, particle: 'を', object: OBJ.phone, infinitiveDe: 'das Handy fallen lassen', presentDe: 'lasse das Handy fallen', pastDe: 'habe das Handy fallen gelassen', level: 'N4', tags: ['accidental', 'prohibitable'], validPlaces: [] },
  { id: 'lose-wallet', verb: V.nakusu, particle: 'を', object: OBJ.wallet, infinitiveDe: 'den Geldbeutel verlieren', presentDe: 'verliere den Geldbeutel', pastDe: 'habe den Geldbeutel verloren', level: 'N4', tags: ['accidental', 'prohibitable'], validPlaces: [] },
  { id: 'be-late', verb: V.okureru, particle: '', infinitiveDe: 'zu spät kommen', presentDe: 'komme zu spät', pastDe: 'bin zu spät gekommen', level: 'N4', tags: ['accidental', 'prohibitable'], validPlaces: [] },
];

export const PASSIVE_SCENARIOS: PassiveScenario[] = [
  { id: 'praise-teacher', agentJp: '先生', agentRuby: '先生[せんせい]', agentKana: 'せんせい', agentDe: 'vom Lehrer', verb: V.homeru, passiveDe: 'Ich wurde vom Lehrer gelobt.' },
  { id: 'scold-teacher', agentJp: '先生', agentRuby: '先生[せんせい]', agentKana: 'せんせい', agentDe: 'vom Lehrer', verb: V.shikaru, passiveDe: 'Ich wurde vom Lehrer geschimpft.' },
  { id: 'ask-friend', agentJp: '友達', agentRuby: '友達[ともだち]', agentKana: 'ともだち', agentDe: 'von einem Freund', verb: V.kiku, passiveDe: 'Ich wurde von einem Freund gefragt.' },
  { id: 'laugh-brother', agentJp: '兄', agentRuby: '兄[あに]', agentKana: 'あに', agentDe: 'von meinem Bruder', verb: V.warau, passiveDe: 'Ich wurde von meinem Bruder ausgelacht.' },
  { id: 'call-mother', agentJp: '母', agentRuby: '母[はは]', agentKana: 'はは', agentDe: 'von meiner Mutter', verb: V.yobu, passiveDe: 'Ich wurde von meiner Mutter gerufen.' },
  { id: 'invite-friend', agentJp: '友達', agentRuby: '友達[ともだち]', agentKana: 'ともだち', agentDe: 'von einem Freund', verb: V.sasou, passiveDe: 'Ich wurde von einem Freund eingeladen.' },
  { id: 'praise-boss', agentJp: '社長', agentRuby: '社長[しゃちょう]', agentKana: 'しゃちょう', agentDe: 'vom Firmenchef', verb: V.homeru, passiveDe: 'Ich wurde vom Firmenchef gelobt.' },
  { id: 'scold-father', agentJp: '父', agentRuby: '父[ちち]', agentKana: 'ちち', agentDe: 'von meinem Vater', verb: V.shikaru, passiveDe: 'Ich wurde von meinem Vater geschimpft.' },
  { id: 'ask-manager', agentJp: '部長', agentRuby: '部長[ぶちょう]', agentKana: 'ぶちょう', agentDe: 'vom Abteilungsleiter', verb: V.kiku, passiveDe: 'Ich wurde vom Abteilungsleiter gefragt.' },
  { id: 'call-doctor', agentJp: '医者', agentRuby: '医者[いしゃ]', agentKana: 'いしゃ', agentDe: 'vom Arzt', verb: V.yobu, passiveDe: 'Ich wurde vom Arzt gerufen.' },
  { id: 'invite-senior', agentJp: '先輩', agentRuby: '先輩[せんぱい]', agentKana: 'せんぱい', agentDe: 'von einem Älteren', verb: V.sasou, passiveDe: 'Ich wurde von einem Älteren eingeladen.' },
  { id: 'help-sister', agentJp: '姉', agentRuby: '姉[あね]', agentKana: 'あね', agentDe: 'von meiner Schwester', verb: V.tetsudau, passiveDe: 'Mir wurde von meiner Schwester geholfen.' },
];

export const FAVOR_SCENARIOS: FavorScenario[] = [
  { id: 'help-friend', giverJp: '友達', giverRuby: '友達[ともだち]', giverKana: 'ともだち', giverDe: 'Mein Freund', verb: V.tetsudau, objectJp: '', objectRuby: '', objectKana: '', favorDe: 'hat mir netterweise geholfen.' },
  { id: 'teach-jp', giverJp: '先生', giverRuby: '先生[せんせい]', giverKana: 'せんせい', giverDe: 'Die Lehrerin', verb: V.oshieru, objectJp: '日本語を', objectRuby: '日本語[にほんご]を', objectKana: 'にほんごを', favorDe: 'hat mir netterweise Japanisch beigebracht.' },
  { id: 'lend-book', giverJp: '友達', giverRuby: '友達[ともだち]', giverKana: 'ともだち', giverDe: 'Mein Freund', verb: V.kasu, objectJp: '本を', objectRuby: '本[ほん]を', objectKana: 'ほんを', favorDe: 'hat mir netterweise ein Buch geliehen.' },
  { id: 'cook-mom', giverJp: '母', giverRuby: '母[はは]', giverKana: 'はは', giverDe: 'Meine Mutter', verb: V.tsukuru, objectJp: 'ケーキを', objectRuby: 'ケーキを', objectKana: 'けーきを', favorDe: 'hat mir netterweise einen Kuchen gebacken.' },
  { id: 'take-photo-friend', giverJp: '友達', giverRuby: '友達[ともだち]', giverKana: 'ともだち', giverDe: 'Mein Freund', verb: V.toru, objectJp: '写真を', objectRuby: '写真[しゃしん]を', objectKana: 'しゃしんを', favorDe: 'hat netterweise ein Foto gemacht.' },
  { id: 'send-email-senior', giverJp: '先輩', giverRuby: '先輩[せんぱい]', giverKana: 'せんぱい', giverDe: 'Mein Senior', verb: V.okuru, objectJp: 'メールを', objectRuby: 'メールを', objectKana: 'めーるを', favorDe: 'hat mir netterweise eine E-Mail geschickt.' },
  { id: 'explain-teacher', giverJp: '先生', giverRuby: '先生[せんせい]', giverKana: 'せんせい', giverDe: 'Der Lehrer', verb: V.setsumei, objectJp: '', objectRuby: '', objectKana: '', favorDe: 'hat es mir netterweise erklärt.' },
  { id: 'fix-dad', giverJp: '父', giverRuby: '父[ちち]', giverKana: 'ちち', giverDe: 'Mein Vater', verb: V.naosu, objectJp: '車を', objectRuby: '車[くるま]を', objectKana: 'くるまを', favorDe: 'hat mir netterweise das Auto repariert.' },
  { id: 'lend-umbrella', giverJp: '友達', giverRuby: '友達[ともだち]', giverKana: 'ともだち', giverDe: 'Ein Freund', verb: V.kasu, objectJp: '傘を', objectRuby: '傘[かさ]を', objectKana: 'かさを', favorDe: 'hat mir netterweise einen Regenschirm geliehen.' },
  { id: 'buy-coffee-colleague', giverJp: '先輩', giverRuby: '先輩[せんぱい]', giverKana: 'せんぱい', giverDe: 'Mein Senior', verb: V.kau, objectJp: 'コーヒーを', objectRuby: 'コーヒーを', objectKana: 'こーひーを', favorDe: 'hat mir netterweise einen Kaffee gekauft.' },
  { id: 'call-sister', giverJp: '姉', giverRuby: '姉[あね]', giverKana: 'あね', giverDe: 'Meine Schwester', verb: V.denwa, objectJp: '', objectRuby: '', objectKana: '', favorDe: 'hat mich netterweise angerufen.' },
  { id: 'carry-bag-brother', giverJp: '兄', giverRuby: '兄[あに]', giverKana: 'あに', giverDe: 'Mein Bruder', verb: V.motsu, objectJp: '荷物を', objectRuby: '荷物[にもつ]を', objectKana: 'にもつを', favorDe: 'hat mir netterweise das Gepäck getragen.' },
];

export const CAUSATIVE_SCENARIOS: CausativeScenario[] = [
  { id: 'mom-veg', agentJp: '母', agentRuby: '母[はは]', agentKana: 'はは', agentDe: 'meine Mutter', objectJp: '野菜を', objectRuby: '野菜[やさい]を', objectKana: 'やさいを', verb: V.taberu, de: 'Gemüse essen' },
  { id: 'teacher-kanji', agentJp: '先生', agentRuby: '先生[せんせい]', agentKana: 'せんせい', agentDe: 'der Lehrer', objectJp: '漢字を', objectRuby: '漢字[かんじ]を', objectKana: 'かんじを', verb: V.kaku, de: 'Kanji schreiben' },
  { id: 'boss-report', agentJp: '部長', agentRuby: '部長[ぶちょう]', agentKana: 'ぶちょう', agentDe: 'der Abteilungsleiter', objectJp: 'レポートを', objectRuby: 'レポートを', objectKana: 'れぽーとを', verb: V.kaku, de: 'einen Bericht schreiben' },
  { id: 'dad-clean', agentJp: '父', agentRuby: '父[ちち]', agentKana: 'ちち', agentDe: 'mein Vater', objectJp: '部屋を', objectRuby: '部屋[へや]を', objectKana: 'へやを', verb: V.souji, de: 'das Zimmer putzen' },
  { id: 'doctor-rest', agentJp: '医者', agentRuby: '医者[いしゃ]', agentKana: 'いしゃ', agentDe: 'der Arzt', objectJp: '', objectRuby: '', objectKana: '', verb: V.yasumu, de: 'ausruhen' },
  { id: 'friend-wait', agentJp: '友達', agentRuby: '友達[ともだち]', agentKana: 'ともだち', agentDe: 'ein Freund', objectJp: '', objectRuby: '', objectKana: '', verb: V.matsu, de: 'warten' },
  { id: 'teacher-read', agentJp: '先生', agentRuby: '先生[せんせい]', agentKana: 'せんせい', agentDe: 'der Lehrer', objectJp: '本を', objectRuby: '本[ほん]を', objectKana: 'ほんを', verb: V.yomu, de: 'ein Buch lesen' },
  { id: 'mom-dishes', agentJp: '母', agentRuby: '母[はは]', agentKana: 'はは', agentDe: 'meine Mutter', objectJp: '皿を', objectRuby: '皿[さら]を', objectKana: 'さらを', verb: V.arau, de: 'Geschirr spülen' },
  { id: 'senior-drink', agentJp: '先輩', agentRuby: '先輩[せんぱい]', agentKana: 'せんぱい', agentDe: 'ein Senior', objectJp: 'お茶を', objectRuby: 'お茶[おちゃ]を', objectKana: 'おちゃを', verb: V.nomu, de: 'Tee trinken' },
  { id: 'teacher-speak', agentJp: '先生', agentRuby: '先生[せんせい]', agentKana: 'せんせい', agentDe: 'der Lehrer', objectJp: '日本語を', objectRuby: '日本語[にほんご]を', objectKana: 'にほんごを', verb: V.hanasu, de: 'Japanisch sprechen' },
];

export const COMPARISON_PAIRS: ComparisonPair[] = [
  { id: 'train-bus', aJp: 'バス', aRuby: 'バス', aKana: 'ばす', aDe: 'Bus', bJp: '電車', bRuby: '電車[でんしゃ]', bKana: 'でんしゃ', bDe: 'Zug', adjJp: '速いです', adjRuby: '速[はや]いです', adjKana: 'はやいです', adjDe: 'schnell' },
  { id: 'tea-coffee', aJp: 'コーヒー', aRuby: 'コーヒー', aKana: 'こーひー', aDe: 'Kaffee', bJp: 'お茶', bRuby: 'お茶[おちゃ]', bKana: 'おちゃ', bDe: 'Tee', adjJp: '安いです', adjRuby: '安[やす]いです', adjKana: 'やすいです', adjDe: 'günstig' },
  { id: 'winter-summer', aJp: '夏', aRuby: '夏[なつ]', aKana: 'なつ', aDe: 'Sommer', bJp: '冬', bRuby: '冬[ふゆ]', bKana: 'ふゆ', bDe: 'Winter', adjJp: '好きです', adjRuby: '好[す]きです', adjKana: 'すきです', adjDe: 'beliebt / mag ich lieber' },
  { id: 'cat-dog', aJp: '犬', aRuby: '犬[いぬ]', aKana: 'いぬ', aDe: 'Hund', bJp: '猫', bRuby: '猫[ねこ]', bKana: 'ねこ', bDe: 'Katze', adjJp: '静かです', adjRuby: '静[しず]かです', adjKana: 'しずかです', adjDe: 'ruhig' },
  { id: 'tokyo-kyoto', aJp: '京都', aRuby: '京都[きょうと]', aKana: 'きょうと', aDe: 'Kyoto', bJp: '東京', bRuby: '東京[とうきょう]', bKana: 'とうきょう', bDe: 'Tokio', adjJp: '大きいです', adjRuby: '大[おお]きいです', adjKana: 'おおきいです', adjDe: 'groß' },
  { id: 'bike-walk', aJp: '歩くの', aRuby: '歩[ある]くの', aKana: 'あるくの', aDe: 'zu Fuß gehen', bJp: '自転車', bRuby: '自転車[じてんしゃ]', bKana: 'じてんしゃ', bDe: 'Fahrrad', adjJp: '速いです', adjRuby: '速[はや]いです', adjKana: 'はやいです', adjDe: 'schnell' },
  { id: 'plane-train', aJp: '電車', aRuby: '電車[でんしゃ]', aKana: 'でんしゃ', aDe: 'Zug', bJp: '飛行機', bRuby: '飛行機[ひこうき]', bKana: 'ひこうき', bDe: 'Flugzeug', adjJp: '高いです', adjRuby: '高[たか]いです', adjKana: 'たかいです', adjDe: 'teuer' },
  { id: 'sushi-ramen', aJp: 'ラーメン', aRuby: 'ラーメン', aKana: 'らーめん', aDe: 'Ramen', bJp: '寿司', bRuby: '寿司[すし]', bKana: 'すし', bDe: 'Sushi', adjJp: '高いです', adjRuby: '高[たか]いです', adjKana: 'たかいです', adjDe: 'teuer' },
];

export const EXISTENCE_SCENARIOS: ExistenceScenario[] = [
  { id: 'cat-park', placeJp: '公園', placeRuby: '公園[こうえん]', placeKana: 'こうえん', placeDe: 'im Park', subjectJp: '猫', subjectRuby: '猫[ねこ]', subjectKana: 'ねこ', subjectDe: 'eine Katze', animate: true },
  { id: 'dog-room', placeJp: '部屋', placeRuby: '部屋[へや]', placeKana: 'へや', placeDe: 'im Zimmer', subjectJp: '犬', subjectRuby: '犬[いぬ]', subjectKana: 'いぬ', subjectDe: 'ein Hund', animate: true },
  { id: 'teacher-school', placeJp: '学校', placeRuby: '学校[がっこう]', placeKana: 'がっこう', placeDe: 'in der Schule', subjectJp: '先生', subjectRuby: '先生[せんせい]', subjectKana: 'せんせい', subjectDe: 'ein Lehrer', animate: true },
  { id: 'friend-cafe', placeJp: 'カフェ', placeRuby: 'カフェ', placeKana: 'かふぇ', placeDe: 'im Café', subjectJp: '友達', subjectRuby: '友達[ともだち]', subjectKana: 'ともだち', subjectDe: 'ein Freund', animate: true },
  { id: 'doctor-hospital', placeJp: '病院', placeRuby: '病院[びょういん]', placeKana: 'びょういん', placeDe: 'im Krankenhaus', subjectJp: '医者', subjectRuby: '医者[いしゃ]', subjectKana: 'いしゃ', subjectDe: 'ein Arzt', animate: true },
  { id: 'book-desk', placeJp: '机の上', placeRuby: '机[つくえ]の上[うえ]', placeKana: 'つくえのうえ', placeDe: 'auf dem Tisch', subjectJp: '本', subjectRuby: '本[ほん]', subjectKana: 'ほん', subjectDe: 'ein Buch', animate: false },
  { id: 'cafe-station', placeJp: '駅の近く', placeRuby: '駅[えき]の近[ちか]く', placeKana: 'えきのちかく', placeDe: 'nahe dem Bahnhof', subjectJp: 'カフェ', subjectRuby: 'カフェ', subjectKana: 'かふぇ', subjectDe: 'ein Café', animate: false },
  { id: 'pen-bag', placeJp: 'かばんの中', placeRuby: 'かばんの中[なか]', placeKana: 'かばんのなか', placeDe: 'in der Tasche', subjectJp: 'ペン', subjectRuby: 'ペン', subjectKana: 'ぺん', subjectDe: 'ein Stift', animate: false },
  { id: 'bank-station', placeJp: '駅の前', placeRuby: '駅[えき]の前[まえ]', placeKana: 'えきのまえ', placeDe: 'vor dem Bahnhof', subjectJp: '銀行', subjectRuby: '銀行[ぎんこう]', subjectKana: 'ぎんこう', subjectDe: 'eine Bank', animate: false },
  { id: 'chair-room', placeJp: '部屋', placeRuby: '部屋[へや]', placeKana: 'へや', placeDe: 'im Zimmer', subjectJp: '椅子', subjectRuby: '椅子[いす]', subjectKana: 'いす', subjectDe: 'ein Stuhl', animate: false },
];

export const ADJ_FRAMES: AdjFrame[] = [
  { id: 'shop-cheap', adj: { dict: '安い', kana: 'やすい', ruby: '安[やす]い', adjClass: 'i' }, subject: { id: 'this-shop', jp: 'この店', ruby: 'この店[みせ]', reading: 'このみせ', de: 'dieser Laden', level: 'N5' }, de: 'günstig', level: 'N5', tags: ['positive', 'changeable'] },
  { id: 'bag-expensive', adj: { dict: '高い', kana: 'たかい', ruby: '高[たか]い', adjClass: 'i' }, subject: { id: 'this-bag', jp: 'このかばん', ruby: 'このかばん', reading: 'このかばん', de: 'diese Tasche', level: 'N5' }, de: 'teuer', level: 'N5', tags: ['negative', 'changeable'] },
  { id: 'cake-tasty', adj: { dict: 'おいしい', kana: 'おいしい', ruby: 'おいしい', adjClass: 'i' }, subject: OBJ.cake, de: 'lecker', level: 'N5', tags: ['positive', 'observable'] },
  { id: 'weather-cold', adj: { dict: '寒い', kana: 'さむい', ruby: '寒[さむ]い', adjClass: 'i' }, subject: TIME_ITEMS[0], de: 'kalt', level: 'N5', tags: ['negative', 'changeable', 'observable'] },
  { id: 'weather-hot', adj: { dict: '暑い', kana: 'あつい', ruby: '暑[あつ]い', adjClass: 'i' }, subject: TIME_ITEMS[0], de: 'heiß', level: 'N5', tags: ['negative', 'changeable', 'observable'] },
  { id: 'weather-good', adj: { dict: 'いい', kana: 'いい', ruby: 'いい', adjClass: 'i' }, subject: { id: 'weather', jp: '天気', ruby: '天気[てんき]', reading: 'てんき', de: 'Wetter', level: 'N5' }, de: 'gut', level: 'N5', tags: ['positive', 'observable', 'changeable'] },
  { id: 'test-hard', adj: { dict: '難しい', kana: 'むずかしい', ruby: '難[むずか]しい', adjClass: 'i' }, subject: { id: 'test', jp: 'このテスト', ruby: 'このテスト', reading: 'このてすと', de: 'dieser Test', level: 'N4' }, de: 'schwierig', level: 'N4', tags: ['negative', 'observable'] },
  { id: 'movie-fun', adj: { dict: '面白い', kana: 'おもしろい', ruby: '面白[おもしろ]い', adjClass: 'i' }, subject: OBJ.movie, de: 'interessant', level: 'N5', tags: ['positive', 'observable'] },
  { id: 'book-long', adj: { dict: '長い', kana: 'ながい', ruby: '長[なが]い', adjClass: 'i' }, subject: OBJ.book, de: 'lang', level: 'N5', tags: ['negative', 'observable'] },
  { id: 'room-quiet', adj: { dict: '静か', kana: 'しずか', ruby: '静[しず]か', adjClass: 'na' }, subject: PLACE_ITEMS[2], de: 'ruhig', level: 'N4', tags: ['positive', 'changeable'] },
  { id: 'town-famous', adj: { dict: '有名', kana: 'ゆうめい', ruby: '有名[ゆうめい]', adjClass: 'na' }, subject: { id: 'town', jp: 'この町', ruby: 'この町[まち]', reading: 'このまち', de: 'diese Stadt', level: 'N4' }, de: 'berühmt', level: 'N4', tags: ['positive', 'changeable'] },
  { id: 'room-dark', adj: { dict: '暗い', kana: 'くらい', ruby: '暗[くら]い', adjClass: 'i' }, subject: { id: 'outside', jp: '外', ruby: '外[そと]', reading: 'そと', de: 'draußen', level: 'N4' }, de: 'dunkel', level: 'N4', tags: ['negative', 'changeable', 'observable'] },
  { id: 'room-bright', adj: { dict: '明るい', kana: 'あかるい', ruby: '明[あか]るい', adjClass: 'i' }, subject: PLACE_ITEMS[2], de: 'hell', level: 'N5', tags: ['positive', 'changeable', 'observable'] },
  { id: 'weather-warm', adj: { dict: '暖かい', kana: 'あたたかい', ruby: '暖[あたた]かい', adjClass: 'i' }, subject: TIME_ITEMS[1], de: 'warm', level: 'N4', tags: ['positive', 'changeable'] },
  { id: 'station-convenient', adj: { dict: '便利', kana: 'べんり', ruby: '便利[べんり]', adjClass: 'na' }, subject: PLACE_ITEMS[3], de: 'praktisch', level: 'N5', tags: ['positive', 'changeable'] },
  { id: 'test-easy', adj: { dict: '簡単', kana: 'かんたん', ruby: '簡単[かんたん]', adjClass: 'na' }, subject: { id: 'exam', jp: 'この試験', ruby: 'この試験[しけん]', reading: 'このしけん', de: 'diese Prüfung', level: 'N4' }, de: 'einfach', level: 'N4', tags: ['positive', 'observable'] },
  { id: 'park-wide', adj: { dict: '広い', kana: 'ひろい', ruby: '広[ひろ]い', adjClass: 'i' }, subject: PLACE_ITEMS[4], de: 'geräumig', level: 'N5', tags: ['positive', 'observable'] },
  { id: 'coffee-hot', adj: { dict: '熱い', kana: 'あつい', ruby: '熱[あつ]い', adjClass: 'i' }, subject: OBJ.coffee, de: 'heiß', level: 'N5', tags: ['negative', 'observable'] },
  { id: 'tea-cold', adj: { dict: '冷たい', kana: 'つめたい', ruby: '冷[つめ]たい', adjClass: 'i' }, subject: OBJ.tea, de: 'kalt', level: 'N5', tags: ['positive', 'observable'] },
  { id: 'life-busy', adj: { dict: '忙しい', kana: 'いそがしい', ruby: '忙[いそが]しい', adjClass: 'i' }, subject: TIME_ITEMS[0], de: 'beschäftigt', level: 'N5', tags: ['negative', 'changeable'] },
];

export const VOCAB_DICTIONARY: VocabItem[] = (() => {
  const byJp = new Map<string, VocabItem>();
  for (const item of [
    ...PLACE_ITEMS,
    ...TIME_ITEMS,
    ...Object.values(OBJ),
    ...CORE_VOCAB_LIST,
    ...CORE_VOCAB_EXTRA,
  ]) {
    if (!byJp.has(item.jp)) byJp.set(item.jp, item);
  }
  return Array.from(byJp.values());
})();
