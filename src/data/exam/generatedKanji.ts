import { rubyToKana, stripRuby } from '../../utils/rubyParser';
import { JlptLevel } from '../../types/grammar';
import { kanjiTopic } from './examTypes';
import { kanjiDistractors } from './generatedLanguage';
import { Build, ExamTemplate, filler, templates } from './generatorTools';

/**
 * Endless kanji questions: words of one kind share sentences that make sense for all of them.
 * X, Y, P and Z are the slots of `filler`, ＿ is the asked word.
 */
interface WordGroup {
  frames: string[];
  words: [ruby: string, de: string][];
}

const N5_WORDS: WordGroup[] = [
  {
    frames: ['Z、Xと＿へ行[い]きます。', 'P、＿でXに会[あ]いました。', 'Xは今[いま]、＿にいます。', '＿はここから近[ちか]いですか。', 'Z、＿の前[まえ]でXを待[ま]ちます。'],
    words: [
      ['学校[がっこう]', 'Schule'], ['大学[だいがく]', 'Universität'], ['病院[びょういん]', 'Krankenhaus'], ['銀行[ぎんこう]', 'Bank'],
      ['公園[こうえん]', 'Park'], ['会社[かいしゃ]', 'Firma'], ['駅[えき]', 'Bahnhof'], ['食堂[しょくどう]', 'Kantine'],
      ['図書館[としょかん]', 'Bibliothek'], ['喫茶店[きっさてん]', 'Café'], ['花屋[はなや]', 'Blumenladen'], ['本屋[ほんや]', 'Buchladen'],
    ],
  },
  {
    frames: ['P、新[あたら]しい＿を買[か]いました。', 'この＿はXのです。', 'Xの＿はどれですか。', 'これはXにもらった＿です。'],
    words: [
      ['時計[とけい]', 'Uhr'], ['車[くるま]', 'Auto'], ['電話[でんわ]', 'Telefon'], ['帽子[ぼうし]', 'Hut'], ['辞書[じしょ]', 'Wörterbuch'],
      ['雑誌[ざっし]', 'Zeitschrift'], ['靴[くつ]', 'Schuhe'], ['傘[かさ]', 'Schirm'], ['自転車[じてんしゃ]', 'Fahrrad'], ['机[つくえ]', 'Schreibtisch'],
    ],
  },
  {
    frames: ['P、スーパーで＿を買[か]いました。', 'Xは＿が好[す]きです。', '冷蔵庫[れいぞうこ]に＿がありますか。'],
    words: [
      ['魚[さかな]', 'Fisch'], ['牛乳[ぎゅうにゅう]', 'Milch'], ['野菜[やさい]', 'Gemüse'], ['果物[くだもの]', 'Obst'], ['卵[たまご]', 'Ei'], ['牛肉[ぎゅうにく]', 'Rindfleisch'], ['水[みず]', 'Wasser'],
    ],
  },
  {
    frames: ['＿、Xと映画[えいが]を見[み]ます。', '＿は仕事[しごと]がありません。', '＿、いっしょに出[で]かけませんか。'],
    words: [['来週[らいしゅう]', 'nächste Woche'], ['午後[ごご]', 'Nachmittag'], ['土曜日[どようび]', 'Samstag'], ['金曜日[きんようび]', 'Freitag'], ['来月[らいげつ]', 'nächster Monat'], ['水曜日[すいようび]', 'Mittwoch'], ['火曜日[かようび]', 'Dienstag']],
  },
  {
    frames: ['＿、公園[こうえん]を歩[ある]きます。', 'Xは＿、日本語[にほんご]を勉強[べんきょう]します。', '＿、コーヒーを飲[の]みます。'],
    words: [['毎日[まいにち]', 'jeden Tag'], ['毎朝[まいあさ]', 'jeden Morgen'], ['毎晩[まいばん]', 'jeden Abend'], ['毎週[まいしゅう]', 'jede Woche']],
  },
  {
    frames: ['Xのかばんは＿です。', 'もっと＿かばんがほしいです。', 'P、＿かばんを買[か]いました。'],
    words: [['大[おお]きい', 'groß'], ['小[ちい]さい', 'klein'], ['新[あたら]しい', 'neu'], ['古[ふる]い', 'alt'], ['高[たか]い', 'teuer'], ['安[やす]い', 'billig'], ['黒[くろ]い', 'schwarz'], ['白[しろ]い', 'weiß'], ['青[あお]い', 'blau'], ['軽[かる]い', 'leicht']],
  },
  { frames: ['P、友達[ともだち]の家[いえ]で晩[ばん]ごはんを＿。'], words: [['食[た]べました', 'essen']] },
  { frames: ['Xは今朝[けさ]、水[みず]を＿。', 'P、薬[くすり]を＿。'], words: [['飲[の]みました', 'trinken, einnehmen']] },
  { frames: ['P、Xと映画[えいが]を＿。', 'P、公園[こうえん]で鳥[とり]を＿。'], words: [['見[み]ました', 'sehen']] },
  { frames: ['P、図書館[としょかん]で本[ほん]を＿。', 'Xの手紙[てがみ]を＿。'], words: [['読[よ]みました', 'lesen']] },
  { frames: ['P、Xに手紙[てがみ]を＿。', 'ここに名前[なまえ]を＿。'], words: [['書[か]きました', 'schreiben']] },
  { frames: ['P、Xと日本語[にほんご]で＿。', '電話[でんわ]でXと＿。'], words: [['話[はな]しました', 'sprechen']] },
  { frames: ['P、デパートで靴[くつ]を＿。', 'Xは新[あたら]しい車[くるま]を＿。'], words: [['買[か]いました', 'kaufen']] },
  { frames: ['P、駅[えき]でXに＿。', '学校[がっこう]の前[まえ]で先生[せんせい]に＿。'], words: [['会[あ]いました', 'treffen']] },
  { frames: ['P、海[うみ]へ＿。', 'Xは一人[ひとり]で京都[きょうと]へ＿。'], words: [['行[い]きました', 'gehen']] },
  { frames: ['Xは七時[しちじ]に家[いえ]を＿。', 'P、朝[あさ]早[はや]くホテルを＿。'], words: [['出[で]ました', 'verlassen']] },
  { frames: ['P、学校[がっこう]を＿。', 'Xは病気[びょうき]で仕事[しごと]を＿。'], words: [['休[やす]みました', 'freihaben, fehlen']] },
  { frames: ['この部屋[へや]に＿ください。', '寒[さむ]いですから、早[はや]く中[なか]に＿ください。'], words: [['入[はい]って', 'hineingehen']] },
];

const N4_WORDS: WordGroup[] = [
  {
    frames: ['Z、Xと＿へ行[い]く予定[よてい]です。', 'P、＿でXに会[あ]いました。', '＿までの道[みち]を教[おし]えてください。', '＿はこの町[まち]の北[きた]にあります。'],
    words: [
      ['空港[くうこう]', 'Flughafen'], ['美術館[びじゅつかん]', 'Kunstmuseum'], ['工場[こうじょう]', 'Fabrik'], ['神社[じんじゃ]', 'Schrein'], ['旅館[りょかん]', 'Gasthaus'],
      ['動物園[どうぶつえん]', 'Zoo'], ['教会[きょうかい]', 'Kirche'], ['港[みなと]', 'Hafen'], ['会場[かいじょう]', 'Veranstaltungsort'], ['事務所[じむしょ]', 'Büro'],
      ['海岸[かいがん]', 'Küste'], ['市役所[しやくしょ]', 'Rathaus'],
    ],
  },
  {
    frames: ['P、新[あたら]しい＿を買[か]いました。', 'この＿はXにもらいました。', 'Xの＿はとてもきれいです。'],
    words: [['着物[きもの]', 'Kimono'], ['手袋[てぶくろ]', 'Handschuhe'], ['人形[にんぎょう]', 'Puppe'], ['指輪[ゆびわ]', 'Ring'], ['家具[かぐ]', 'Möbel'], ['布団[ふとん]', 'Futon'], ['鏡[かがみ]', 'Spiegel'], ['棚[たな]', 'Regal']],
  },
  {
    frames: ['Xと＿について話[はな]しました。', 'Xは大学[だいがく]で＿の勉強[べんきょう]をしています。', '＿の本[ほん]を図書館[としょかん]で借[か]りました。'],
    words: [['歴史[れきし]', 'Geschichte'], ['文化[ぶんか]', 'Kultur'], ['経済[けいざい]', 'Wirtschaft'], ['医学[いがく]', 'Medizin'], ['文学[ぶんがく]', 'Literatur'], ['地理[ちり]', 'Geografie'], ['政治[せいじ]', 'Politik'], ['科学[かがく]', 'Naturwissenschaft'], ['法律[ほうりつ]', 'Recht'], ['教育[きょういく]', 'Erziehung']],
  },
  {
    frames: ['Z、大切[たいせつ]な＿があります。', 'Xは＿のことを心配[しんぱい]しています。', '＿の時間[じかん]が変[か]わりました。'],
    words: [['会議[かいぎ]', 'Besprechung'], ['試験[しけん]', 'Prüfung'], ['試合[しあい]', 'Spiel'], ['面接[めんせつ]', 'Vorstellungsgespräch'], ['約束[やくそく]', 'Verabredung'], ['仕事[しごと]', 'Arbeit'], ['授業[じゅぎょう]', 'Unterricht']],
  },
  {
    frames: ['Xの＿を聞[き]かせてください。', 'この＿をXに伝[つた]えてください。'],
    words: [['意見[いけん]', 'Meinung'], ['計画[けいかく]', 'Plan'], ['理由[りゆう]', 'Grund'], ['返事[へんじ]', 'Antwort'], ['経験[けいけん]', 'Erfahrung']],
  },
  {
    frames: ['このかばんは＿です。', 'Xはもっと＿かばんを探[さが]しています。', '＿荷物[にもつ]は持[も]って行[い]きません。'],
    words: [['重[おも]い', 'schwer'], ['軽[かる]い', 'leicht'], ['赤[あか]い', 'rot'], ['黒[くろ]い', 'schwarz'], ['古[ふる]い', 'alt']],
  },
  { frames: ['P、荷物[にもつ]を二階[にかい]まで＿。', 'Xといっしょにテーブルを＿。'], words: [['運[はこ]びました', 'tragen']] },
  { frames: ['P、Xに荷物[にもつ]を＿。', '国[くに]の両親[りょうしん]に写真[しゃしん]を＿。'], words: [['送[おく]りました', 'schicken']] },
  { frames: ['約束[やくそく]の時間[じかん]に＿ので、Xに謝[あやま]りました。', '電車[でんしゃ]が止[と]まって、授業[じゅぎょう]に＿。'], words: [['遅[おく]れました', 'zu spät kommen']] },
  { frames: ['大事[だいじ]な問題[もんだい]ですから、よく＿ください。', 'Xの意見[いけん]も聞[き]いて、もう一度[いちど]＿ください。'], words: [['考[かんが]えて', 'nachdenken']] },
  { frames: ['古[ふる]い切手[きって]を＿、Xにあげました。', 'ノートを全部[ぜんぶ]＿、先生[せんせい]に出[だ]してください。'], words: [['集[あつ]めて', 'sammeln']] },
  { frames: ['Xの説明[せつめい]は＿です。', 'この答[こた]えが＿と思[おも]います。'], words: [['正[ただ]しい', 'richtig']] },
  { frames: ['P、池[いけ]の周[まわ]りを＿。', 'Xは今朝[けさ]、駅[えき]まで＿。'], words: [['走[はし]りました', 'laufen']] },
  { frames: ['店[みせ]は朝[あさ]九時[くじ]に＿ください。', '暑[あつ]いので、窓[まど]を＿ください。'], words: [['開[あ]けて', 'öffnen']] },
  { frames: ['P、Xにペンを＿あげました。', 'お金[かね]がなかったので、Xが少[すこ]し＿くれました。'], words: [['貸[か]して', 'verleihen']] },
  { frames: ['図書館[としょかん]で本[ほん]を五冊[ごさつ]＿。', 'P、Xに傘[かさ]を＿。'], words: [['借[か]りました', 'ausleihen']] },
  { frames: ['P、友達[ともだち]の結婚式[けっこんしき]で歌[うた]を＿。', 'Xは大[おお]きい声[こえ]で＿。'], words: [['歌[うた]いました', 'singen']] },
  { frames: ['Xは日本語[にほんご]の先生[せんせい]から漢字[かんじ]を＿。', '姉[あね]は母[はは]に料理[りょうり]を＿。'], words: [['習[なら]いました', 'lernen (bei jemandem)']] },
  { frames: ['P、Xに日本語[にほんご]を＿。', 'おばあさんに駅[えき]までの道[みち]を＿。'], words: [['教[おし]えました', 'beibringen, erklären']] },
];

const wordQuestion = (groups: WordGroup[], part: 'reading' | 'spelling'): Build => (p) => {
  // Every word is equally likely, no matter how large its group is.
  const { frames, word: [ruby, de] } = p.one(groups.flatMap((g) => g.words.map((word) => ({ frames: g.frames, word }))));
  const [, kanji, reading, okurigana] = ruby.match(/^([^[]+)\[([^\]]+)\](.*)$/)!;
  const sentence = filler(p)(p.one(frames));
  // The sentence must not give the asked kanji away.
  if (sentence.includes(kanji)) return null;
  const { readings, spellings } = kanjiDistractors(kanji + okurigana, kanji, reading, okurigana);
  // Short verbs and adjectives have few lookalikes; words with the same ending fill up.
  const sameEnding = okurigana === '' ? [] : groups
    .flatMap((g) => g.words.map(([other]) => other))
    .filter((other) => other !== ruby && other.split(']')[1] === okurigana)
    .map((other) => (part === 'reading' ? rubyToKana(other) : stripRuby(other)));
  const similar = p.some(part === 'reading' ? readings : spellings, 3);
  const wrong = [...new Set([...similar, ...p.some(sameEnding, 3)])].slice(0, 3);
  if (wrong.length < 3) return null;
  const [asked, right] = part === 'reading' ? [kanji + okurigana, rubyToKana(ruby)] : [rubyToKana(ruby), kanji + okurigana];
  return {
    topics: [kanjiTopic(kanji)],
    plainChoices: true,
    items: [{ prompt: sentence.replace('＿', `{${asked}}`), choices: [right, ...wrong], explanationDe: `${ruby} = ${de}.` }],
  };
};

const kanjiTemplates = (level: JlptLevel, groups: WordGroup[]) => [
  ...templates(level, 'kanjiReading', { reading: wordQuestion(groups, 'reading') }, 12),
  ...templates(level, 'orthography', { spelling: wordQuestion(groups, 'spelling') }, 10),
];

export const KANJI_TEMPLATES: ExamTemplate[] = [...kanjiTemplates('N5', N5_WORDS), ...kanjiTemplates('N4', N4_WORDS)];
