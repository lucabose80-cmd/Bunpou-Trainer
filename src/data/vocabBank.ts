import { JlptLevel } from '../types/grammar';
import { AdjInput, VerbInput } from '../utils/japaneseConjugator';

export interface VocabItem {
  id: string;
  jp: string;
  ruby: string;
  reading: string;
  de: string;
  level: JlptLevel;
}

export interface ActionFrame {
  id: string;
  verb: VerbInput;
  particle: 'を' | 'に' | 'へ' | '';
  object?: VocabItem;
  infinitiveDe: string;
  presentDe: string;
  pastDe: string;
  level: JlptLevel;
}

export interface AdjFrame {
  id: string;
  adj: AdjInput;
  subject: VocabItem;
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
];

export const TIME_ITEMS: VocabItem[] = [
  { id: 'today', jp: '今日', ruby: '今日[きょう]', reading: 'きょう', de: 'heute', level: 'N5' },
  { id: 'tomorrow', jp: '明日', ruby: '明日[あした]', reading: 'あした', de: 'morgen', level: 'N5' },
  { id: 'yesterday', jp: '昨日', ruby: '昨日[きのう]', reading: 'きのう', de: 'gestern', level: 'N5' },
  { id: 'every_day', jp: '毎日', ruby: '毎日[まいにち]', reading: 'まいにち', de: 'jeden Tag', level: 'N5' },
  { id: 'next_week', jp: '来週', ruby: '来週[らいしゅう]', reading: 'らいしゅう', de: 'nächste Woche', level: 'N5' },
];

const V = {
  taberu: { dict: '食べる', kana: 'たべる', ruby: '食[た]べる', verbClass: 'ichidan' } as VerbInput,
  nomu: { dict: '飲む', kana: 'のむ', ruby: '飲[の]む', verbClass: 'godan' } as VerbInput,
  yomu: { dict: '読む', kana: 'よむ', ruby: '読[よ]む', verbClass: 'godan' } as VerbInput,
  miru: { dict: '見る', kana: 'みる', ruby: '見[み]る', verbClass: 'ichidan' } as VerbInput,
  kaku: { dict: '書く', kana: 'かく', ruby: '書[か]く', verbClass: 'godan' } as VerbInput,
  kau: { dict: '買う', kana: 'かう', ruby: '買[か]う', verbClass: 'godan' } as VerbInput,
  benkyou: { dict: '勉強する', kana: 'べんきょうする', ruby: '勉強[べんきょう]する', verbClass: 'suru' } as VerbInput,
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
};

const OBJ: Record<string, VocabItem> = {
  ramen: { id: 'ramen', jp: 'ラーメン', ruby: 'ラーメン', reading: 'らーめん', de: 'Ramen', level: 'N5' },
  sushi: { id: 'sushi', jp: '寿司', ruby: '寿司[すし]', reading: 'すし', de: 'Sushi', level: 'N5' },
  cake: { id: 'cake', jp: 'ケーキ', ruby: 'ケーキ', reading: 'けーき', de: 'Kuchen', level: 'N5' },
  coffee: { id: 'coffee', jp: 'コーヒー', ruby: 'コーヒー', reading: 'こーひー', de: 'Kaffee', level: 'N5' },
  tea: { id: 'tea', jp: 'お茶', ruby: 'お茶[おちゃ]', reading: 'おちゃ', de: 'Tee', level: 'N5' },
  water: { id: 'water', jp: '水', ruby: '水[みず]', reading: 'みず', de: 'Wasser', level: 'N5' },
  book: { id: 'book', jp: '本', ruby: '本[ほん]', reading: 'ほん', de: 'Buch', level: 'N5' },
  kanji: { id: 'kanji', jp: '漢字', ruby: '漢字[かんじ]', reading: 'かんじ', de: 'Kanji', level: 'N4' },
  movie: { id: 'movie', jp: '映画', ruby: '映画[えいが]', reading: 'えいが', de: 'Film', level: 'N5' },
  letter: { id: 'letter', jp: '手紙', ruby: '手紙[てがみ]', reading: 'てがみ', de: 'Brief', level: 'N5' },
  report: { id: 'report', jp: 'レポート', ruby: 'レポート', reading: 'れぽーと', de: 'Bericht', level: 'N4' },
  ticket: { id: 'ticket', jp: 'チケット', ruby: 'チケット', reading: 'ちけっと', de: 'Ticket', level: 'N4' },
  japanese: { id: 'japanese', jp: '日本語', ruby: '日本語[にほんご]', reading: 'にほんご', de: 'Japanisch', level: 'N5' },
  music: { id: 'music', jp: '音楽', ruby: '音楽[おんがく]', reading: 'おんがく', de: 'Musik', level: 'N5' },
  photo: { id: 'photo', jp: '写真', ruby: '写真[しゃしん]', reading: 'しゃしん', de: 'Foto', level: 'N5' },
  tokyo: { id: 'tokyo', jp: '東京', ruby: '東京[とうきょう]', reading: 'とうきょう', de: 'Tokio', level: 'N5' },
  kyoto: { id: 'kyoto', jp: '京都', ruby: '京都[きょうと]', reading: 'きょうと', de: 'Kyoto', level: 'N5' },
  japan: { id: 'japan', jp: '日本', ruby: '日本[にほん]', reading: 'にほん', de: 'Japan', level: 'N5' },
  hotel: { id: 'hotel', jp: 'ホテル', ruby: 'ホテル', reading: 'ほてる', de: 'Hotel', level: 'N4' },
  wallet: { id: 'wallet', jp: '財布', ruby: '財布[さいふ]', reading: 'さいふ', de: 'Geldbeutel', level: 'N4' },
};

export const ACTION_FRAMES: ActionFrame[] = [
  { id: 'eat-ramen', verb: V.taberu, particle: 'を', object: OBJ.ramen, infinitiveDe: 'Ramen essen', presentDe: 'esse Ramen', pastDe: 'habe Ramen gegessen', level: 'N5' },
  { id: 'eat-sushi', verb: V.taberu, particle: 'を', object: OBJ.sushi, infinitiveDe: 'Sushi essen', presentDe: 'esse Sushi', pastDe: 'habe Sushi gegessen', level: 'N5' },
  { id: 'eat-cake', verb: V.taberu, particle: 'を', object: OBJ.cake, infinitiveDe: 'Kuchen essen', presentDe: 'esse Kuchen', pastDe: 'habe Kuchen gegessen', level: 'N5' },
  { id: 'drink-coffee', verb: V.nomu, particle: 'を', object: OBJ.coffee, infinitiveDe: 'Kaffee trinken', presentDe: 'trinke Kaffee', pastDe: 'habe Kaffee getrunken', level: 'N5' },
  { id: 'drink-tea', verb: V.nomu, particle: 'を', object: OBJ.tea, infinitiveDe: 'Tee trinken', presentDe: 'trinke Tee', pastDe: 'habe Tee getrunken', level: 'N5' },
  { id: 'drink-water', verb: V.nomu, particle: 'を', object: OBJ.water, infinitiveDe: 'Wasser trinken', presentDe: 'trinke Wasser', pastDe: 'habe Wasser getrunken', level: 'N5' },
  { id: 'read-book', verb: V.yomu, particle: 'を', object: OBJ.book, infinitiveDe: 'ein Buch lesen', presentDe: 'lese ein Buch', pastDe: 'habe ein Buch gelesen', level: 'N5' },
  { id: 'read-kanji', verb: V.yomu, particle: 'を', object: OBJ.kanji, infinitiveDe: 'Kanji lesen', presentDe: 'lese Kanji', pastDe: 'habe Kanji gelesen', level: 'N4' },
  { id: 'watch-movie', verb: V.miru, particle: 'を', object: OBJ.movie, infinitiveDe: 'einen Film sehen', presentDe: 'sehe einen Film', pastDe: 'habe einen Film gesehen', level: 'N5' },
  { id: 'write-letter', verb: V.kaku, particle: 'を', object: OBJ.letter, infinitiveDe: 'einen Brief schreiben', presentDe: 'schreibe einen Brief', pastDe: 'habe einen Brief geschrieben', level: 'N5' },
  { id: 'write-report', verb: V.kaku, particle: 'を', object: OBJ.report, infinitiveDe: 'einen Bericht schreiben', presentDe: 'schreibe einen Bericht', pastDe: 'habe einen Bericht geschrieben', level: 'N4' },
  { id: 'buy-book', verb: V.kau, particle: 'を', object: OBJ.book, infinitiveDe: 'ein Buch kaufen', presentDe: 'kaufe ein Buch', pastDe: 'habe ein Buch gekauft', level: 'N5' },
  { id: 'buy-ticket', verb: V.kau, particle: 'を', object: OBJ.ticket, infinitiveDe: 'ein Ticket kaufen', presentDe: 'kaufe ein Ticket', pastDe: 'habe ein Ticket gekauft', level: 'N4' },
  { id: 'study-jp', verb: V.benkyou, particle: 'を', object: OBJ.japanese, infinitiveDe: 'Japanisch lernen', presentDe: 'lerne Japanisch', pastDe: 'habe Japanisch gelernt', level: 'N5' },
  { id: 'study-kanji', verb: V.benkyou, particle: 'を', object: OBJ.kanji, infinitiveDe: 'Kanji lernen', presentDe: 'lerne Kanji', pastDe: 'habe Kanji gelernt', level: 'N4' },
  { id: 'go-tokyo', verb: V.iku, particle: 'へ', object: OBJ.tokyo, infinitiveDe: 'nach Tokio fahren', presentDe: 'fahre nach Tokio', pastDe: 'bin nach Tokio gefahren', level: 'N5' },
  { id: 'go-kyoto', verb: V.iku, particle: 'へ', object: OBJ.kyoto, infinitiveDe: 'nach Kyoto fahren', presentDe: 'fahre nach Kyoto', pastDe: 'bin nach Kyoto gefahren', level: 'N5' },
  { id: 'go-japan', verb: V.iku, particle: 'へ', object: OBJ.japan, infinitiveDe: 'nach Japan reisen', presentDe: 'reise nach Japan', pastDe: 'bin nach Japan gereist', level: 'N5' },
  { id: 'come-home', verb: V.kuru, particle: '', infinitiveDe: 'kommen', presentDe: 'komme', pastDe: 'bin gekommen', level: 'N5' },
  { id: 'speak-jp', verb: V.hanasu, particle: 'を', object: OBJ.japanese, infinitiveDe: 'Japanisch sprechen', presentDe: 'spreche Japanisch', pastDe: 'habe Japanisch gesprochen', level: 'N5' },
  { id: 'listen-music', verb: V.kiku, particle: 'を', object: OBJ.music, infinitiveDe: 'Musik hören', presentDe: 'höre Musik', pastDe: 'habe Musik gehört', level: 'N5' },
  { id: 'take-photo', verb: V.toru, particle: 'を', object: OBJ.photo, infinitiveDe: 'ein Foto machen', presentDe: 'mache ein Foto', pastDe: 'habe ein Foto gemacht', level: 'N5' },
  { id: 'swim', verb: V.oyogu, particle: '', infinitiveDe: 'schwimmen', presentDe: 'schwimme', pastDe: 'bin geschwommen', level: 'N5' },
  { id: 'wake-up', verb: V.okiru, particle: '', infinitiveDe: 'aufstehen', presentDe: 'stehe auf', pastDe: 'bin aufgestanden', level: 'N5' },
  { id: 'sleep', verb: V.neru, particle: '', infinitiveDe: 'schlafen', presentDe: 'schlafe', pastDe: 'habe geschlafen', level: 'N5' },
  { id: 'return-home', verb: V.kaeru, particle: '', infinitiveDe: 'nach Hause gehen', presentDe: 'gehe nach Hause', pastDe: 'bin nach Hause gegangen', level: 'N5' },
  { id: 'wait', verb: V.matsu, particle: '', infinitiveDe: 'warten', presentDe: 'warte', pastDe: 'habe gewartet', level: 'N5' },
  { id: 'forget-wallet', verb: V.wasureru, particle: 'を', object: OBJ.wallet, infinitiveDe: 'den Geldbeutel vergessen', presentDe: 'vergesse den Geldbeutel', pastDe: 'habe den Geldbeutel vergessen', level: 'N4' },
  { id: 'reserve-hotel', verb: V.yoyaku, particle: 'を', object: OBJ.hotel, infinitiveDe: 'ein Hotel reservieren', presentDe: 'reserviere ein Hotel', pastDe: 'habe ein Hotel reserviert', level: 'N4' },
];

export const ADJ_FRAMES: AdjFrame[] = [
  { id: 'shop-cheap', adj: { dict: '安い', kana: 'やすい', ruby: '安[やす]い', adjClass: 'i' }, subject: { id: 'this-shop', jp: 'この店', ruby: 'この店[みせ]', reading: 'このみせ', de: 'dieser Laden', level: 'N5' }, de: 'günstig', level: 'N5' },
  { id: 'shop-expensive', adj: { dict: '高い', kana: 'たかい', ruby: '高[たか]い', adjClass: 'i' }, subject: { id: 'this-bag', jp: 'このかばん', ruby: 'このかばん', reading: 'このかばん', de: 'diese Tasche', level: 'N5' }, de: 'teuer', level: 'N5' },
  { id: 'cake-tasty', adj: { dict: 'おいしい', kana: 'おいしい', ruby: 'おいしい', adjClass: 'i' }, subject: OBJ.cake, de: 'lecker', level: 'N5' },
  { id: 'weather-cold', adj: { dict: '寒い', kana: 'さむい', ruby: '寒[さむ]い', adjClass: 'i' }, subject: TIME_ITEMS[0], de: 'kalt', level: 'N5' },
  { id: 'weather-good', adj: { dict: 'いい', kana: 'いい', ruby: 'いい', adjClass: 'i' }, subject: { id: 'weather', jp: '天気', ruby: '天気[てんき]', reading: 'てんき', de: 'Wetter', level: 'N5' }, de: 'gut', level: 'N5' },
  { id: 'test-hard', adj: { dict: '難しい', kana: 'むずかしい', ruby: '難[むずか]しい', adjClass: 'i' }, subject: { id: 'test', jp: 'このテスト', ruby: 'このテスト', reading: 'このてすと', de: 'dieser Test', level: 'N4' }, de: 'schwierig', level: 'N4' },
  { id: 'room-quiet', adj: { dict: '静か', kana: 'しずか', ruby: '静[しず]か', adjClass: 'na' }, subject: PLACE_ITEMS[2], de: 'ruhig', level: 'N4' },
  { id: 'town-famous', adj: { dict: '有名', kana: 'ゆうめい', ruby: '有名[ゆうめい]', adjClass: 'na' }, subject: { id: 'town', jp: 'この町', ruby: 'この町[まち]', reading: 'このまち', de: 'diese Stadt', level: 'N4' }, de: 'berühmt', level: 'N4' },
  { id: 'room-dark', adj: { dict: '暗い', kana: 'くらい', ruby: '暗[くら]い', adjClass: 'i' }, subject: PLACE_ITEMS[2], de: 'dunkel', level: 'N4' },
  { id: 'weather-warm', adj: { dict: '暖かい', kana: 'あたたかい', ruby: '暖[あたた]かい', adjClass: 'i' }, subject: TIME_ITEMS[1], de: 'warm', level: 'N4' },
];

export const VOCAB_DICTIONARY: VocabItem[] = [
  ...PLACE_ITEMS,
  ...TIME_ITEMS,
  ...Object.values(OBJ),
  { id: 'neko', jp: '猫', ruby: '猫[ねこ]', reading: 'ねこ', de: 'Katze', level: 'N5' },
  { id: 'suki', jp: '好き', ruby: '好[す]き', reading: 'すき', de: 'mögen', level: 'N5' },
  { id: 'gakusei', jp: '学生', ruby: '学生[がくせい]', reading: 'がくせい', de: 'Student', level: 'N5' },
  { id: 'sensei', jp: '先生', ruby: '先生[せんせい]', reading: 'せんせい', de: 'Lehrer', level: 'N5' },
  { id: 'tomodachi', jp: '友達', ruby: '友達[ともだち]', reading: 'ともだち', de: 'Freund', level: 'N5' },
  { id: 'shigoto', jp: '仕事', ruby: '仕事[しごと]', reading: 'しごと', de: 'Arbeit', level: 'N4' },
  { id: 'ame', jp: '雨', ruby: '雨[あめ]', reading: 'あめ', de: 'Regen', level: 'N5' },
  { id: 'tenki', jp: '天気', ruby: '天気[てんき]', reading: 'てんき', de: 'Wetter', level: 'N5' },
  { id: 'jikan', jp: '時間', ruby: '時間[じかん]', reading: 'じかん', de: 'Zeit', level: 'N5' },
  { id: 'densha', jp: '電車', ruby: '電車[でんしゃ]', reading: 'でんしゃ', de: 'Zug', level: 'N5' },
  { id: 'kuruma', jp: '車', ruby: '車[くるま]', reading: 'くるま', de: 'Auto', level: 'N5' },
  { id: 'kusuri', jp: '薬', ruby: '薬[くすり]', reading: 'くすり', de: 'Medizin', level: 'N4' },
  { id: 'byouki', jp: '病気', ruby: '病気[びょうき]', reading: 'びょうき', de: 'krank / Krankheit', level: 'N4' },
  { id: 'yasumi', jp: '休み', ruby: '休[やす]み', reading: 'やすみ', de: 'frei / Pause', level: 'N5' },
  { id: 'isha', jp: '医者', ruby: '医者[いしゃ]', reading: 'いしゃ', de: 'Arzt', level: 'N4' },
  { id: 'shizuka', jp: '静か', ruby: '静[しず]か', reading: 'しずか', de: 'ruhig', level: 'N4' },
  { id: 'yuumei', jp: '有名', ruby: '有名[ゆうめい]', reading: 'ゆうめい', de: 'berühmt', level: 'N4' },
  { id: 'yasashii', jp: '優しい', ruby: '優[やさ]しい', reading: 'やさしい', de: 'nett / sanft', level: 'N4' },
  { id: 'isogashii', jp: '忙しい', ruby: '忙[いそが]しい', reading: 'いそがしい', de: 'beschäftigt', level: 'N4' },
  { id: 'muzukashii', jp: '難しい', ruby: '難[むずか]しい', reading: 'むずかしい', de: 'schwierig', level: 'N4' },
  { id: 'taberu', jp: '食', ruby: '食[た]べる', reading: 'たべる', de: 'essen', level: 'N5' },
  { id: 'nomu', jp: '飲', ruby: '飲[の]む', reading: 'のむ', de: 'trinken', level: 'N5' },
  { id: 'yomu', jp: '読', ruby: '読[よ]む', reading: 'よむ', de: 'lesen', level: 'N5' },
  { id: 'miru', jp: '見', ruby: '見[み]る', reading: 'みる', de: 'sehen', level: 'N5' },
  { id: 'kaku', jp: '書', ruby: '書[か]く', reading: 'かく', de: 'schreiben', level: 'N5' },
  { id: 'kau', jp: '買', ruby: '買[か]う', reading: 'かう', de: 'kaufen', level: 'N5' },
  { id: 'iku', jp: '行', ruby: '行[い]く', reading: 'いく', de: 'gehen / fahren', level: 'N5' },
  { id: 'kuru', jp: '来', ruby: '来[く]る', reading: 'くる', de: 'kommen', level: 'N5' },
  { id: 'benkyou', jp: '勉強', ruby: '勉強[べんきょう]', reading: 'べんきょう', de: 'lernen', level: 'N5' },
  { id: 'hanasu', jp: '話', ruby: '話[はな]す', reading: 'はなす', de: 'sprechen', level: 'N5' },
  { id: 'kiku', jp: '聞', ruby: '聞[き]く', reading: 'きく', de: 'hören / fragen', level: 'N5' },
  { id: 'toru', jp: '撮', ruby: '撮[と]る', reading: 'とる', de: 'fotografieren', level: 'N5' },
  { id: 'oyogu', jp: '泳', ruby: '泳[およ]ぐ', reading: 'およぐ', de: 'schwimmen', level: 'N5' },
  { id: 'okiru', jp: '起', ruby: '起[お]きる', reading: 'おきる', de: 'aufstehen', level: 'N5' },
  { id: 'neru', jp: '寝', ruby: '寝[ね]る', reading: 'ねる', de: 'schlafen', level: 'N5' },
  { id: 'kaeru', jp: '帰', ruby: '帰[かえ]る', reading: 'かえる', de: 'heimkehren', level: 'N5' },
  { id: 'matsu', jp: '待', ruby: '待[ま]つ', reading: 'まつ', de: 'warten', level: 'N5' },
  { id: 'wasureru', jp: '忘', ruby: '忘[わす]れる', reading: 'わすれる', de: 'vergessen', level: 'N4' },
  { id: 'shiru', jp: '知', ruby: '知[し]る', reading: 'しる', de: 'wissen / kennen', level: 'N4' },
  { id: 'tetsudau', jp: '手伝', ruby: '手伝[てつだ]う', reading: 'てつだう', de: 'helfen', level: 'N4' },
  { id: 'oshieru', jp: '教', ruby: '教[おし]える', reading: 'おしえる', de: 'lehren / zeigen', level: 'N4' },
  { id: 'yasui', jp: '安', ruby: '安[やす]い', reading: 'やすい', de: 'günstig', level: 'N5' },
  { id: 'takai', jp: '高', ruby: '高[たか]い', reading: 'たかい', de: 'hoch / teuer', level: 'N5' },
  { id: 'samui', jp: '寒', ruby: '寒[さむ]い', reading: 'さむい', de: 'kalt', level: 'N5' },
  { id: 'atsui', jp: '暑', ruby: '暑[あつ]い', reading: 'あつい', de: 'heiß', level: 'N5' },
  { id: 'kurai', jp: '暗', ruby: '暗[くら]い', reading: 'くらい', de: 'dunkel', level: 'N4' },
  { id: 'atatakai', jp: '暖', ruby: '暖[あたた]かい', reading: 'あたたかい', de: 'warm', level: 'N4' },
  { id: 'yoyaku', jp: '予約', ruby: '予約[よやく]', reading: 'よやく', de: 'reservieren', level: 'N4' },
  { id: 'hataraku', jp: '働', ruby: '働[はたら]く', reading: 'はたらく', de: 'arbeiten', level: 'N4' },
  { id: 'noru', jp: '乗', ruby: '乗[の]る', reading: 'のる', de: 'einsteigen / nehmen', level: 'N4' },
  { id: 'watashi', jp: '私', ruby: '私[わたし]', reading: 'わたし', de: 'ich', level: 'N5' },
];
