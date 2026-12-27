import { ListeningExercise } from '../data/listeningBank';
import { ReadingPassage } from '../data/readingBank';

/** A word in ruby notation with its German meaning. */
interface Option {
  jp: string;
  de: string;
  kana?: string;
}

/**
 * Mixes the seed before picking. Plain multiples of the seed would tie every pick to
 * `mode = s % n`, so each kind of exercise would always have the same answer.
 */
export function pick<T>(arr: readonly T[], seed: number, salt: number): T {
  let h = (seed % 4294967296) ^ Math.imul(salt, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return arr[((h ^ (h >>> 16)) >>> 0) % arr.length];
}

type ReadingBody = Omit<ReadingPassage, 'id' | 'level'>;
type ListeningBody = Omit<ListeningExercise, 'id' | 'level'>;

function question(
  id: string,
  questionDe: string,
  options: readonly Option[],
  right: Option,
  quote: string,
): ReadingPassage['questions'][number] {
  return {
    id,
    questionDe,
    choices: options.map((o) => o.de),
    answer: right.de,
    explanationDe: `Im Text steht: 「${quote}」 (${right.de}).`,
  };
}

const kanaOf = (o: Option) => o.kana ?? o.jp;

// ---------------------------------------------------------------- Reading N5

function readingSunday(s: number): ReadingBody {
  const people: Option[] = [
    { jp: '友達[ともだち]', de: 'Mit Freunden' },
    { jp: '母[はは]', de: 'Mit der Mutter' },
    { jp: '兄[あに]', de: 'Mit dem älteren Bruder' },
  ];
  const places = [
    { jp: '公園[こうえん]', de: 'In den Park', act: '写真[しゃしん]を撮[と]りました' },
    { jp: '海[うみ]', de: 'Ans Meer', act: '魚[さかな]を食[た]べました' },
    { jp: 'デパート', de: 'Ins Kaufhaus', act: '靴[くつ]を買[か]いました' },
  ];
  const feelings: Option[] = [
    { jp: '楽[たの]しかったです', de: 'Es hat Spaß gemacht' },
    { jp: '少[すこ]し疲[つか]れました', de: 'Sie war ein bisschen müde' },
  ];
  const who = pick(people, s, 21);
  const where = pick(places, s, 22);
  const end = pick(feelings, s, 23);
  return {
    title: '先週[せんしゅう]の日曜日[にちようび]',
    genreDe: 'Neu generiert · Tagebuch',
    textJp: `先週[せんしゅう]の日曜日[にちようび]は天気[てんき]がよかったです。わたしは${who.jp}と${where.jp}へ行[い]きました。そこで${where.act}。それから、カフェでお茶[ちゃ]を飲[の]みました。${end.jp}。`,
    summaryDe: 'Ein neu generierter Tagebucheintrag über den Sonntag.',
    glossary: [
      { jp: '天気', reading: 'てんき', de: 'Wetter' },
      { jp: 'そこで', reading: 'そこで', de: 'dort' },
      { jp: 'それから', reading: 'それから', de: 'danach' },
    ],
    questions: [
      question(`grq-a-${s}`, 'Mit wem war die Person unterwegs?', people, who, `${who.jp}と`),
      question(`grq-b-${s}`, 'Wohin ist sie gegangen?', places, where, `${where.jp}へ行[い]きました`),
      question(`grq-c-${s}`, 'Wie war der Tag am Ende für sie?', feelings, end, end.jp),
    ],
  };
}

function readingRoom(s: number): ReadingBody {
  const spots: Option[] = [
    { jp: '机[つくえ]の上[うえ]', de: 'Auf dem Schreibtisch' },
    { jp: '椅子[いす]の下[した]', de: 'Unter dem Stuhl' },
    { jp: '窓[まど]の前[まえ]', de: 'Vor dem Fenster' },
  ];
  const pets: Option[] = [
    { jp: '猫[ねこ]', de: 'Eine Katze' },
    { jp: '犬[いぬ]', de: 'Einen Hund' },
  ];
  const wishes: Option[] = [
    { jp: '新[あたら]しいテレビ', de: 'Einen neuen Fernseher' },
    { jp: '大[おお]きい本棚[ほんだな]', de: 'Ein großes Bücherregal' },
    { jp: 'いいパソコン', de: 'Einen guten Computer' },
  ];
  const spot = pick(spots, s, 24);
  const pet = pick(pets, s, 25);
  const wish = pick(wishes, s, 26);
  return {
    title: 'わたしの部屋[へや]',
    genreDe: 'Neu generiert · Beschreibung',
    textJp: `わたしの部屋[へや]は狭[せま]いですが、とても明[あか]るいです。部屋[へや]に机[つくえ]と椅子[いす]があります。${pet.jp}もいます。${pet.jp}はいつも${spot.jp}で寝[ね]ています。わたしは${wish.jp}がほしいです。`,
    summaryDe: 'Eine neu generierte Beschreibung eines Zimmers.',
    glossary: [
      { jp: '狭い', reading: 'せまい', de: 'eng' },
      { jp: '明るい', reading: 'あかるい', de: 'hell' },
      { jp: 'ほしい', reading: 'ほしい', de: 'haben wollen' },
    ],
    questions: [
      question(`grq-a-${s}`, 'Welches Tier hat die Person?', pets, pet, `${pet.jp}もいます`),
      question(`grq-b-${s}`, 'Wo schläft das Tier immer?', spots, spot, `${spot.jp}で寝[ね]ています`),
      question(`grq-c-${s}`, 'Was wünscht sich die Person?', wishes, wish, `${wish.jp}がほしいです`),
    ],
  };
}

function readingFriend(s: number): ReadingBody {
  const jobs: Option[] = [
    { jp: '医者[いしゃ]', de: 'Arzt' },
    { jp: '学生[がくせい]', de: 'Student' },
    { jp: '英語[えいご]の先生[せんせい]', de: 'Englischlehrer' },
  ];
  const likes: Option[] = [
    { jp: '料理[りょうり]', de: 'Kochen' },
    { jp: '音楽[おんがく]', de: 'Musik' },
    { jp: '野球[やきゅう]', de: 'Baseball' },
  ];
  const plans: Option[] = [
    { jp: '映画[えいが]を見[み]ます', de: 'Einen Film sehen' },
    { jp: '日本語[にほんご]を勉強[べんきょう]します', de: 'Japanisch lernen' },
    { jp: 'プールで泳[およ]ぎます', de: 'Im Schwimmbad schwimmen' },
  ];
  const job = pick(jobs, s, 27);
  const like = pick(likes, s, 28);
  const plan = pick(plans, s, 29);
  return {
    title: 'わたしの友達[ともだち]',
    genreDe: 'Neu generiert · Vorstellung',
    textJp: `わたしの友達[ともだち]の田中[たなか]さんは${job.jp}です。東京[とうきょう]に住[す]んでいます。田中[たなか]さんは${like.jp}が大好[だいす]きです。明日[あした]、わたしたちは一緒[いっしょ]に${plan.jp}。`,
    summaryDe: 'Eine neu generierte Vorstellung eines Freundes.',
    glossary: [
      { jp: '住んでいます', reading: 'すんでいます', de: 'wohnt' },
      { jp: '大好き', reading: 'だいすき', de: 'sehr gern mögen' },
      { jp: '一緒に', reading: 'いっしょに', de: 'zusammen' },
    ],
    questions: [
      question(`grq-a-${s}`, 'Was ist Tanaka von Beruf?', jobs, job, `田中[たなか]さんは${job.jp}です`),
      question(`grq-b-${s}`, 'Was mag Tanaka sehr?', likes, like, `${like.jp}が大好[だいす]きです`),
      question(`grq-c-${s}`, 'Was machen die beiden morgen?', plans, plan, plan.jp),
    ],
  };
}

// ---------------------------------------------------------------- Reading N4

function readingSick(s: number): ReadingBody {
  const causes: Option[] = [
    { jp: '昨日[きのう]、雨[あめ]の中[なか]を歩[ある]いた', de: 'Sie ist im Regen gelaufen' },
    { jp: '毎日[まいにち]遅[おそ]くまで働[はたら]いていた', de: 'Sie hat jeden Tag bis spät gearbeitet' },
    { jp: '窓[まど]を開[あ]けたまま寝[ね]た', de: 'Sie hat bei offenem Fenster geschlafen' },
  ];
  const advice: Option[] = [
    { jp: '薬[くすり]を飲[の]んだ', de: 'Medizin nehmen' },
    { jp: 'ゆっくり休[やす]んだ', de: 'Sich in Ruhe ausruhen' },
    { jp: '早[はや]く病院[びょういん]へ行[い]った', de: 'Schnell ins Krankenhaus gehen' },
  ];
  const cancelled: Option[] = [
    { jp: '会議[かいぎ]', de: 'An der Besprechung' },
    { jp: '日本語[にほんご]の授業[じゅぎょう]', de: 'Am Japanischunterricht' },
    { jp: '友達[ともだち]のパーティー', de: 'An der Party eines Freundes' },
  ];
  const cause = pick(causes, s, 31);
  const tip = pick(advice, s, 32);
  const off = pick(cancelled, s, 33);
  return {
    title: '風邪[かぜ]をひいた日[ひ]',
    genreDe: 'Neu generiert · Nachricht',
    textJp: `${cause.jp}ので、風邪[かぜ]をひいてしまいました。朝[あさ]から頭[あたま]が痛[いた]くて、熱[ねつ]もあります。姉[あね]に「${tip.jp}ほうがいいよ」と言[い]われました。今日[きょう]は${off.jp}に出[で]られないかもしれません。`,
    summaryDe: 'Eine neu generierte Nachricht über eine Erkältung.',
    glossary: [
      { jp: '風邪をひく', reading: 'かぜをひく', de: 'sich erkälten' },
      { jp: '熱', reading: 'ねつ', de: 'Fieber' },
      { jp: '〜ほうがいい', reading: 'ほうがいい', de: 'sollte lieber' },
    ],
    questions: [
      question(`grq4-a-${s}`, 'Warum hat sich die Person erkältet?', causes, cause, `${cause.jp}ので`),
      question(`grq4-b-${s}`, 'Wozu rät die ältere Schwester?', advice, tip, `${tip.jp}ほうがいいよ`),
      question(`grq4-c-${s}`, 'Woran kann sie heute vielleicht nicht teilnehmen?', cancelled, off, `${off.jp}に出[で]られないかもしれません`),
    ],
  };
}

function readingNewJob(s: number): ReadingBody {
  const shops: Option[] = [
    { jp: '本屋[ほんや]', de: 'In einem Buchladen' },
    { jp: 'レストラン', de: 'In einem Restaurant' },
    { jp: 'ホテル', de: 'In einem Hotel' },
  ];
  const hard: Option[] = [
    { jp: '敬語[けいご]を使[つか]う', de: 'Höfliche Sprache benutzen' },
    { jp: '朝[あさ]早[はや]く起[お]きる', de: 'Früh am Morgen aufstehen' },
    { jp: '仕事[しごと]を全部[ぜんぶ]覚[おぼ]える', de: 'Sich alle Aufgaben merken' },
  ];
  const goals: Option[] = [
    { jp: '車[くるま]を買[か]う', de: 'Ein Auto kaufen' },
    { jp: '日本[にほん]へ旅行[りょこう]する', de: 'Nach Japan reisen' },
    { jp: '一人[ひとり]で住[す]む', de: 'Allein wohnen' },
  ];
  const shop = pick(shops, s, 34);
  const problem = pick(hard, s, 35);
  const goal = pick(goals, s, 36);
  return {
    title: '新[あたら]しいアルバイト',
    genreDe: 'Neu generiert · Alltag',
    textJp: `先月[せんげつ]から${shop.jp}でアルバイトを始[はじ]めました。${problem.jp}のは大変[たいへん]ですが、みんな優[やさ]しいし、仕事[しごと]も面白[おもしろ]いです。${goal.jp}ために、毎月[まいつき]少[すこ]しずつ貯金[ちょきん]しています。`,
    summaryDe: 'Ein neu generierter Text über einen Nebenjob.',
    glossary: [
      { jp: 'アルバイト', reading: 'アルバイト', de: 'Nebenjob' },
      { jp: '大変', reading: 'たいへん', de: 'anstrengend' },
      { jp: '貯金する', reading: 'ちょきんする', de: 'Geld sparen' },
    ],
    questions: [
      question(`grq4-a-${s}`, 'Wo arbeitet die Person?', shops, shop, `${shop.jp}でアルバイトを始[はじ]めました`),
      question(`grq4-b-${s}`, 'Was findet sie anstrengend?', hard, problem, `${problem.jp}のは大変[たいへん]です`),
      question(`grq4-c-${s}`, 'Wofür spart sie?', goals, goal, `${goal.jp}ために`),
    ],
  };
}

function readingLost(s: number): ReadingBody {
  const things: Option[] = [
    { jp: '財布[さいふ]', de: 'Den Geldbeutel' },
    { jp: '鍵[かぎ]', de: 'Den Schlüssel' },
    { jp: '携帯[けいたい]', de: 'Das Handy' },
  ];
  const places: Option[] = [
    { jp: '電車[でんしゃ]の中[なか]', de: 'Im Zug' },
    { jp: '図書館[としょかん]', de: 'In der Bibliothek' },
    { jp: 'タクシーの中[なか]', de: 'Im Taxi' },
  ];
  const helpers: Option[] = [
    { jp: '駅員[えきいん]さん', de: 'Ein Bahnangestellter' },
    { jp: '友達[ともだち]', de: 'Ein Freund' },
    { jp: '知[し]らない人[ひと]', de: 'Eine unbekannte Person' },
  ];
  const thing = pick(things, s, 37);
  const place = pick(places, s, 38);
  const helper = pick(helpers, s, 39);
  return {
    title: '忘[わす]れ物[もの]',
    genreDe: 'Neu generiert · Erlebnis',
    textJp: `昨日[きのう]、${place.jp}に${thing.jp}を忘[わす]れてしまいました。すぐに電話[でんわ]してみましたが、誰[だれ]も出[で]ませんでした。困[こま]っていたら、${helper.jp}が見[み]つけてくれました。これからは気[き]をつけようと思[おも]います。`,
    summaryDe: 'Ein neu generierter Text über einen vergessenen Gegenstand.',
    glossary: [
      { jp: '困る', reading: 'こまる', de: 'in Schwierigkeiten sein' },
      { jp: '見つける', reading: 'みつける', de: 'finden' },
      { jp: '気をつける', reading: 'きをつける', de: 'aufpassen' },
    ],
    questions: [
      question(`grq4-a-${s}`, 'Was hat die Person vergessen?', things, thing, `${thing.jp}を忘[わす]れてしまいました`),
      question(`grq4-b-${s}`, 'Wo hat sie es vergessen?', places, place, `${place.jp}に`),
      question(`grq4-c-${s}`, 'Wer hat es gefunden?', helpers, helper, `${helper.jp}が見[み]つけてくれました`),
    ],
  };
}

export const EXTRA_READING_N5 = [readingSunday, readingRoom, readingFriend];
export const EXTRA_READING_N4 = [readingSick, readingNewJob, readingLost];

// -------------------------------------------------------------- Listening

function listening(
  titleDe: string,
  situationDe: string,
  spokenJp: string,
  transcriptRuby: string,
  questionDe: string,
  options: readonly Option[],
  right: Option,
): ListeningBody {
  return {
    titleDe,
    situationDe,
    spokenJp,
    transcriptRuby,
    questionDe,
    choices: options.map((o) => o.de),
    answer: right.de,
    explanationDe: `Zu hören ist 「${right.jp}」 (${right.de}).`,
  };
}

function listeningWhere(s: number): ListeningBody {
  const things: Option[] = [
    { jp: '鍵[かぎ]', kana: 'かぎ', de: 'Schlüssel' },
    { jp: '傘[かさ]', kana: 'かさ', de: 'Regenschirm' },
    { jp: '辞書[じしょ]', kana: 'じしょ', de: 'Wörterbuch' },
  ];
  const spots: Option[] = [
    { jp: '机[つくえ]の上[うえ]', kana: 'つくえのうえ', de: 'Auf dem Schreibtisch' },
    { jp: 'かばんの中[なか]', kana: 'かばんのなか', de: 'In der Tasche' },
    { jp: 'ドアの前[まえ]', kana: 'ドアのまえ', de: 'Vor der Tür' },
  ];
  const t = pick(things, s, 41);
  const p = pick(spots, s, 42);
  return listening(
    `Verlegt: ${t.de}`,
    'Zu Hause wird etwas gesucht.',
    `わたしの${kanaOf(t)}はどこにありますか。${kanaOf(p)}にありますよ。あ、ありました。ありがとう。`,
    `わたしの${t.jp}はどこにありますか。${p.jp}にありますよ。あ、ありました。ありがとう。`,
    'Wo ist der gesuchte Gegenstand?',
    spots,
    p,
  );
}

function listeningWeekend(s: number): ListeningBody {
  const acts: Option[] = [
    { jp: '部屋[へや]を掃除[そうじ]しました', kana: 'へやをそうじしました', de: 'Das Zimmer geputzt' },
    { jp: '友達[ともだち]と映画[えいが]を見[み]ました', kana: 'ともだちとえいがをみました', de: 'Mit Freunden einen Film gesehen' },
    { jp: '家[いえ]で本[ほん]を読[よ]みました', kana: 'いえでほんをよみました', de: 'Zu Hause ein Buch gelesen' },
  ];
  const a = pick(acts, s, 43);
  return listening(
    'Wochenende',
    'Zwei Kollegen unterhalten sich am Montag.',
    `にちようびになにをしましたか。${kanaOf(a)}。そうですか。いいですね。`,
    `日曜日[にちようび]に何[なに]をしましたか。${a.jp}。そうですか。いいですね。`,
    'Was hat die Person am Sonntag gemacht?',
    acts,
    a,
  );
}

function listeningAdvice(s: number): ListeningBody {
  const tips: Option[] = [
    { jp: '早[はや]く寝[ね]たほうがいい', kana: 'はやくねたほうがいい', de: 'Früh schlafen gehen' },
    { jp: '薬[くすり]を飲[の]んだほうがいい', kana: 'くすりをのんだほうがいい', de: 'Medizin nehmen' },
    { jp: '病院[びょういん]へ行[い]ったほうがいい', kana: 'びょういんへいったほうがいい', de: 'Ins Krankenhaus gehen' },
  ];
  const t = pick(tips, s, 44);
  return listening(
    'Ein guter Rat',
    'Jemand fühlt sich nicht wohl.',
    `どうしたんですか。きのうからあたまがいたいんです。それなら、${kanaOf(t)}ですよ。`,
    `どうしたんですか。昨日[きのう]から頭[あたま]が痛[いた]いんです。それなら、${t.jp}ですよ。`,
    'Was wird der Person geraten?',
    tips,
    t,
  );
}

function listeningLate(s: number): ListeningBody {
  const reasons: Option[] = [
    { jp: '電車[でんしゃ]が遅[おく]れてしまって', kana: 'でんしゃがおくれてしまって', de: 'Der Zug hatte Verspätung' },
    { jp: '道[みち]を間違[まちが]えてしまって', kana: 'みちをまちがえてしまって', de: 'Sie hat sich im Weg geirrt' },
    { jp: '携帯[けいたい]を家[いえ]に忘[わす]れてしまって', kana: 'けいたいをいえにわすれてしまって', de: 'Sie hatte das Handy zu Hause vergessen' },
  ];
  const r = pick(reasons, s, 45);
  return listening(
    'Zu spät zur Verabredung',
    'Eine Person entschuldigt sich.',
    `おそくなってすみません。${kanaOf(r)}。だいじょうぶですよ。わたしもきたばかりです。`,
    `遅[おそ]くなってすみません。${r.jp}。大丈夫[だいじょうぶ]ですよ。わたしも来[き]たばかりです。`,
    'Warum kommt die Person zu spät?',
    reasons,
    r,
  );
}

export const EXTRA_LISTENING_N5 = [listeningWhere, listeningWeekend];
export const EXTRA_LISTENING_N4 = [listeningAdvice, listeningLate];
