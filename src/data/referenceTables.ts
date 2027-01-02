/** Counters, numbers, dates and particles to look up. */

/** Readings of one counter. A leading `!` marks a reading that does not follow the plain pattern. */
export interface Counter {
  id: string;
  /** Ruby text. */
  nameRuby: string;
  useDe: string;
  /** 1 to 10. */
  readings: string[];
  /** „How many?“ */
  question: string;
}

export interface CounterGroup {
  titleDe: string;
  counters: Counter[];
}

const counter = (id: string, nameRuby: string, useDe: string, readings: string, question: string): Counter => ({
  id,
  nameRuby,
  useDe,
  readings: readings.split(' '),
  question,
});

export const COUNTER_GROUPS: CounterGroup[] = [
  {
    titleDe: 'Dinge, Menschen, Tiere',
    counters: [
      counter('tsu', 'つ', 'Dinge allgemein', '!ひとつ !ふたつ !みっつ !よっつ !いつつ !むっつ !ななつ !やっつ !ここのつ !とお', '!いくつ'),
      counter('nin', '人[にん]', 'Personen', '!ひとり !ふたり さんにん !よにん ごにん ろくにん ななにん はちにん きゅうにん じゅうにん', 'なんにん'),
      counter('ko', '個[こ]', 'kleine Dinge', '!いっこ にこ さんこ よんこ ごこ !ろっこ ななこ !はっこ きゅうこ !じゅっこ', 'なんこ'),
      counter('mai', '枚[まい]', 'flache Dinge', 'いちまい にまい さんまい よんまい ごまい ろくまい ななまい はちまい きゅうまい じゅうまい', 'なんまい'),
      counter('hon', '本[ほん]', 'lange Dinge', '!いっぽん にほん !さんぼん よんほん ごほん !ろっぽん ななほん !はっぽん きゅうほん !じゅっぽん', '!なんぼん'),
      counter('hiki', '匹[ひき]', 'kleine Tiere', '!いっぴき にひき !さんびき よんひき ごひき !ろっぴき ななひき !はっぴき きゅうひき !じゅっぴき', '!なんびき'),
      counter('satsu', '冊[さつ]', 'Bücher, Hefte', '!いっさつ にさつ さんさつ よんさつ ごさつ ろくさつ ななさつ !はっさつ きゅうさつ !じゅっさつ', 'なんさつ'),
      counter('dai', '台[だい]', 'Autos, Geräte', 'いちだい にだい さんだい よんだい ごだい ろくだい ななだい はちだい きゅうだい じゅうだい', 'なんだい'),
    ],
  },
  {
    titleDe: 'Mal, Glas, Stockwerk, Alter',
    counters: [
      counter('kai', '回[かい]', 'wie oft', '!いっかい にかい さんかい よんかい ごかい !ろっかい ななかい !はっかい きゅうかい !じゅっかい', 'なんかい'),
      counter('hai', '杯[はい]', 'Gläser, Tassen, Schalen', '!いっぱい にはい !さんばい よんはい ごはい !ろっぱい ななはい !はっぱい きゅうはい !じゅっぱい', '!なんばい'),
      counter('floor', '階[かい]', 'Stockwerke', '!いっかい にかい !さんがい よんかい ごかい !ろっかい ななかい !はっかい きゅうかい !じゅっかい', '!なんがい'),
      counter('sai', '歳[さい]', 'Alter (20 Jahre: はたち)', '!いっさい にさい さんさい よんさい ごさい ろくさい ななさい !はっさい きゅうさい !じゅっさい', 'なんさい'),
    ],
  },
  {
    titleDe: 'Zeit',
    counters: [
      counter('ji', '時[じ]', 'Uhrzeit', 'いちじ にじ さんじ !よじ ごじ ろくじ !しちじ はちじ !くじ じゅうじ', 'なんじ'),
      counter('fun', '分[ふん]', 'Minuten', '!いっぷん にふん !さんぷん !よんぷん ごふん !ろっぷん ななふん !はっぷん きゅうふん !じゅっぷん', '!なんぷん'),
      counter('jikan', '時間[じかん]', 'Stunden (Dauer)', 'いちじかん にじかん さんじかん !よじかん ごじかん ろくじかん ななじかん はちじかん !くじかん じゅうじかん', 'なんじかん'),
      counter('gatsu', '月[がつ]', 'Monatsnamen (11: じゅういちがつ, 12: じゅうにがつ)', 'いちがつ にがつ さんがつ !しがつ ごがつ ろくがつ !しちがつ はちがつ !くがつ じゅうがつ', 'なんがつ'),
      counter('nen', '年[ねん]', 'Jahre', 'いちねん にねん さんねん !よねん ごねん ろくねん ななねん はちねん きゅうねん じゅうねん', 'なんねん'),
    ],
  },
];

/** Numbers: one line per digit, one column per size. */
export const NUMBER_COLUMNS: { headDe: string; nameRuby: string; readings: string[] }[] = [
  { headDe: '1–10', nameRuby: '一[いち]', readings: 'いち に さん よん ご ろく なな はち きゅう じゅう'.split(' ') },
  { headDe: 'Zehner', nameRuby: '十[じゅう]', readings: 'じゅう にじゅう さんじゅう よんじゅう ごじゅう ろくじゅう ななじゅう はちじゅう きゅうじゅう'.split(' ') },
  { headDe: 'Hunderter', nameRuby: '百[ひゃく]', readings: 'ひゃく にひゃく !さんびゃく よんひゃく ごひゃく !ろっぴゃく ななひゃく !はっぴゃく きゅうひゃく'.split(' ') },
  { headDe: 'Tausender', nameRuby: '千[せん]', readings: 'せん にせん !さんぜん よんせん ごせん ろくせん ななせん !はっせん きゅうせん'.split(' ') },
  { headDe: 'Zehntausender', nameRuby: '万[まん]', readings: '!いちまん にまん さんまん よんまん ごまん ろくまん ななまん はちまん きゅうまん じゅうまん'.split(' ') },
];

/** Days of the month, 1 to 31. */
export const DAY_READINGS: string[] = (
  '!ついたち !ふつか !みっか !よっか !いつか !むいか !なのか !ようか !ここのか !とおか ' +
  'じゅういちにち じゅうににち じゅうさんにち !じゅうよっか じゅうごにち じゅうろくにち !じゅうしちにち じゅうはちにち !じゅうくにち !はつか ' +
  'にじゅういちにち にじゅうににち にじゅうさんにち !にじゅうよっか にじゅうごにち にじゅうろくにち !にじゅうしちにち にじゅうはちにち !にじゅうくにち さんじゅうにち さんじゅういちにち'
).split(' ');

export interface ParticleUse {
  particle: string;
  useDe: string;
  /** Ruby text. */
  example: string;
  de: string;
}

export const PARTICLE_GROUPS: { titleDe: string; uses: ParticleUse[] }[] = [
  {
    titleDe: 'Wer, was, wo, wohin',
    uses: [
      { particle: 'は (wa)', useDe: 'Thema: worüber gesprochen wird', example: '私[わたし]は学生[がくせい]です。', de: 'Ich bin Student.' },
      { particle: 'が', useDe: 'Subjekt, neue Information', example: '誰[だれ]が来[き]ますか。', de: 'Wer kommt?' },
      { particle: 'が', useDe: 'bei mögen, können, haben', example: '猫[ねこ]が好[す]きです。', de: 'Ich mag Katzen.' },
      { particle: 'を (o)', useDe: 'direktes Objekt', example: '水[みず]を飲[の]みます。', de: 'Ich trinke Wasser.' },
      { particle: 'を (o)', useDe: 'Weg, den man entlanggeht', example: '公園[こうえん]を歩[ある]きます。', de: 'Ich gehe durch den Park.' },
      { particle: 'に', useDe: 'wo etwas ist', example: '部屋[へや]に猫[ねこ]がいます。', de: 'Im Zimmer ist eine Katze.' },
      { particle: 'に', useDe: 'Zeitpunkt', example: '七時[しちじ]に起[お]きます。', de: 'Ich stehe um 7 Uhr auf.' },
      { particle: 'に', useDe: 'Ziel', example: '学校[がっこう]に行[い]きます。', de: 'Ich gehe zur Schule.' },
      { particle: 'に', useDe: 'Empfänger', example: '友[とも]だちに電話[でんわ]します。', de: 'Ich rufe einen Freund an.' },
      { particle: 'で', useDe: 'Ort einer Handlung', example: '図書館[としょかん]で勉強[べんきょう]します。', de: 'Ich lerne in der Bibliothek.' },
      { particle: 'で', useDe: 'Mittel, Werkzeug', example: 'バスで行[い]きます。', de: 'Ich fahre mit dem Bus.' },
      { particle: 'へ (e)', useDe: 'Richtung', example: '日本[にほん]へ行[い]きます。', de: 'Ich reise nach Japan.' },
    ],
  },
  {
    titleDe: 'Verbinden & aufzählen',
    uses: [
      { particle: 'の', useDe: 'Besitz, Zugehörigkeit', example: '私[わたし]の本[ほん]です。', de: 'Das ist mein Buch.' },
      { particle: 'と', useDe: 'und (vollständig)', example: 'パンと卵[たまご]を買[か]います。', de: 'Ich kaufe Brot und Eier.' },
      { particle: 'と', useDe: 'zusammen mit', example: '友[とも]だちと話[はな]します。', de: 'Ich rede mit einem Freund.' },
      { particle: 'や', useDe: 'und (Beispiele)', example: '本[ほん]やペンがあります。', de: 'Es gibt Bücher, Stifte und so weiter.' },
      { particle: 'も', useDe: 'auch', example: '私[わたし]も行[い]きます。', de: 'Ich gehe auch.' },
    ],
  },
  {
    titleDe: 'Grenzen & Vergleich',
    uses: [
      { particle: 'から', useDe: 'von, ab', example: '九時[くじ]から働[はたら]きます。', de: 'Ich arbeite ab 9 Uhr.' },
      { particle: 'まで', useDe: 'bis', example: '駅[えき]まで歩[ある]きます。', de: 'Ich gehe bis zum Bahnhof.' },
      { particle: 'より', useDe: 'als (Vergleich)', example: '夏[なつ]より冬[ふゆ]が好[す]きです。', de: 'Ich mag den Winter lieber als den Sommer.' },
      { particle: 'だけ', useDe: 'nur', example: '水[みず]だけ飲[の]みます。', de: 'Ich trinke nur Wasser.' },
      { particle: 'しか', useDe: 'nur, mit Verneinung', example: '百円[ひゃくえん]しかありません。', de: 'Ich habe nur 100 Yen.' },
    ],
  },
  {
    titleDe: 'Satzende & Begründung',
    uses: [
      { particle: 'か', useDe: 'Frage', example: '学生[がくせい]ですか。', de: 'Bist du Student?' },
      { particle: 'ね', useDe: 'nicht wahr?', example: '暑[あつ]いですね。', de: 'Heiß, nicht wahr?' },
      { particle: 'よ', useDe: 'gibt Neues weiter, betont', example: 'おいしいですよ。', de: 'Das ist lecker, glaub mir.' },
      { particle: 'から', useDe: 'weil', example: '暑[あつ]いから、窓[まど]を開[あ]けます。', de: 'Weil es heiß ist, öffne ich das Fenster.' },
      { particle: 'ので', useDe: 'weil, da (weicher)', example: '雨[あめ]なので、行[い]きません。', de: 'Da es regnet, gehe ich nicht.' },
      { particle: 'のに', useDe: 'obwohl', example: '勉強[べんきょう]したのに、忘[わす]れました。', de: 'Obwohl ich gelernt habe, habe ich es vergessen.' },
      { particle: 'けど', useDe: 'aber', example: '高[たか]いけど、買[か]います。', de: 'Es ist teuer, aber ich kaufe es.' },
    ],
  },
];
