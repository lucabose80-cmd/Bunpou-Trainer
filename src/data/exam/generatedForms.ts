import { Activity, does, N4_ACTIVITIES, N5_ACTIVITIES, pair } from './activities';
import { Build, ExamTemplate, filler, GeneratedText, Pick, templates } from './generatorTools';
import { VerbForm, verbForm } from './verbForms';

/**
 * Endless questions about verb forms and word order. Every template names the actions that make
 * sense in it, and only offers forms that are wrong for all of them.
 */

const action = (object: string, verb: string, de: string): Activity => ({ object, verb, de });

/** What one does on a free day at home, in any order. */
const DAILY = [
  action('部屋[へや]を', '掃除[そうじ]する', 'putzen'),
  action('コーヒーを', '飲[の]む', 'Kaffee trinken'),
  action('新聞[しんぶん]を', '読[よ]む', 'Zeitung lesen'),
  action('宿題[しゅくだい]を', 'する', 'Hausaufgaben machen'),
  action('手紙[てがみ]を', '書[か]く', 'einen Brief schreiben'),
  action('昼[ひる]ごはんを', '食[た]べる', 'zu Mittag essen'),
  action('音楽[おんがく]を', '聞[き]く', 'Musik hören'),
  action('シャワーを', '浴[あ]びる', 'duschen'),
  action('友達[ともだち]に', '電話[でんわ]する', 'einen Freund anrufen'),
  action('テレビを', '見[み]る', 'fernsehen'),
  action('服[ふく]を', '洗[あら]う', 'Wäsche waschen'),
  action('野菜[やさい]を', '買[か]う', 'Gemüse kaufen'),
];

/** Something that has to be done by a certain day. */
const DUTIES = [
  action('部屋[へや]を', '片付[かたづ]ける', 'das Zimmer aufräumen'),
  action('書類[しょるい]を', 'コピーする', 'Unterlagen kopieren'),
  action('レポートを', '書[か]く', 'einen Bericht schreiben'),
  action('ホテルを', '予約[よやく]する', 'ein Hotel reservieren'),
  action('荷物[にもつ]を', '送[おく]る', 'ein Paket schicken'),
  action('引[ひ]っ越[こ]しの準備[じゅんび]を', 'する', 'den Umzug vorbereiten'),
  action('漢字[かんじ]を', '覚[おぼ]える', 'Kanji lernen'),
  action('自転車[じてんしゃ]を', '直[なお]す', 'das Fahrrad reparieren'),
  action('本[ほん]を', '返[かえ]す', 'Bücher zurückgeben'),
  action('電気代[でんきだい]を', '払[はら]う', 'die Stromrechnung bezahlen'),
  action('飛行機[ひこうき]の時間[じかん]を', '調[しら]べる', 'die Flugzeiten nachsehen'),
];

/** Preparations before guests come. */
const PREPARATIONS = [
  action('部屋[へや]を', '掃除[そうじ]する', 'putzen'),
  action('ケーキを', '作[つく]る', 'einen Kuchen backen'),
  action('飲[の]み物[もの]を', '買[か]う', 'Getränke kaufen'),
  action('花[はな]を', '飾[かざ]る', 'Blumen hinstellen'),
  action('いすを', '並[なら]べる', 'Stühle aufstellen'),
  action('お皿[さら]を', '洗[あら]う', 'Teller spülen'),
  action('ビールを', '冷[ひ]やす', 'Bier kalt stellen'),
  action('テーブルを', '運[はこ]ぶ', 'den Tisch hinübertragen'),
];

const HABITS = [
  action('野菜[やさい]を', '食[た]べる', 'Gemüse essen'),
  action('新聞[しんぶん]を', '読[よ]む', 'Zeitung lesen'),
  action('日本語[にほんご]で日記[にっき]を', '書[か]く', 'auf Japanisch Tagebuch schreiben'),
  action('漢字[かんじ]を', '覚[おぼ]える', 'Kanji lernen'),
  action('ピアノを', '練習[れんしゅう]する', 'Klavier üben'),
  action('水[みず]をたくさん', '飲[の]む', 'viel Wasser trinken'),
  action('駅[えき]まで', '歩[ある]く', 'bis zum Bahnhof laufen'),
  action('公園[こうえん]を', '走[はし]る', 'im Park laufen'),
  action('早[はや]く', '起[お]きる', 'früh aufstehen'),
];

/** Annoying things somebody else did. */
const ANNOYANCES = [
  action('日記[にっき]を', '読[よ]む', 'das Tagebuch lesen'),
  action('ケーキを', '食[た]べる', 'den Kuchen aufessen'),
  action('古[ふる]い写真[しゃしん]を', '見[み]る', 'alte Fotos ansehen'),
  action('大事[だいじ]な手紙[てがみ]を', '捨[す]てる', 'einen wichtigen Brief wegwerfen'),
  action('カメラを', '壊[こわ]す', 'die Kamera kaputt machen'),
  action('服[ふく]を', '汚[よご]す', 'die Kleidung schmutzig machen'),
  action('名前[なまえ]を', '間違[まちが]える', 'den Namen verwechseln'),
  action('ジュースを', '飲[の]む', 'den Saft austrinken'),
];

/** Chores a mother can make somebody do; the plain verb does not fit with に. */
const CHORES = [
  action('お皿[さら]を', '洗[あら]う', 'Teller spülen'),
  action('靴[くつ]を', '洗[あら]う', 'Schuhe waschen'),
  action('部屋[へや]を', '掃除[そうじ]する', 'putzen'),
  action('ピアノを', '練習[れんしゅう]する', 'Klavier üben'),
  action('英語[えいご]を', '勉強[べんきょう]する', 'Englisch lernen'),
  action('古[ふる]い自転車[じてんしゃ]を', '直[なお]す', 'das alte Fahrrad reparieren'),
];

/** Things that say who made or did them. */
const MADE: [noun: string, verb: string][] = [
  ['写真[しゃしん]', '撮[と]る'], ['ケーキ', '作[つく]る'], ['手紙[てがみ]', '書[か]く'], ['花[はな]', '買[か]う'],
  ['絵[え]', 'かく'], ['本[ほん]', '読[よ]む'], ['かばん', '買[か]う'], ['カレー', '作[つく]る'], ['人形[にんぎょう]', '作[つく]る'],
  ['お菓子[かし]', '買[か]う'], ['皿[さら]', '洗[あら]う'], ['セーター', '着[き]る'], ['椅子[いす]', '直[なお]す'],
];

/** Coming days that suit any plan. */
const SOON = ['明日[あした]', '今度[こんど]の日曜日[にちようび]に', '来週[らいしゅう]の土曜日[どようび]に', '明日[あした]の午後[ごご]', '今週[こんしゅう]の金曜日[きんようび]に'];
const RECENT = ['昨日[きのう]', '先週[せんしゅう]', '日曜日[にちようび]に', '一昨日[おととい]'];
const DEADLINES = ['明日[あした]', '金曜日[きんようび]', '来週[らいしゅう]', '月曜日[げつようび]の朝[あさ]', '今週[こんしゅう]の土曜日[どようび]'];
const PUBLIC_PLACES = ['図書館[としょかん]', '公園[こうえん]', '喫茶店[きっさてん]', 'スーパー', '花屋[はなや]', 'レストラン'];

const withPlace = N5_ACTIVITIES.filter((a) => a.place);
const outside = N5_ACTIVITIES.filter((a) => a.place && PUBLIC_PLACES.includes(a.place));
const N4_ALL = [...N4_ACTIVITIES, ...N5_ACTIVITIES];
const favours = (from: Activity[]) => from.filter((a) => a.favour);
const skills = (from: Activity[]) => from.filter((a) => a.skill);
const experiences = (from: Activity[]) => from.filter((a) => a.experience);

/** One gap for the verb of the action. */
function gap(
  topic: string,
  a: Activity,
  right: VerbForm,
  wrong: VerbForm[],
  sentence: (gapped: string) => string,
  explanationDe: string,
): GeneratedText {
  return {
    topics: [topic],
    items: [{
      prompt: sentence(`${a.object}（　）`),
      choices: [right, ...wrong].map((f) => verbForm(a.verb, f)),
      explanationDe: `${a.object}${verbForm(a.verb, 'dict')} = ${a.de}. ${explanationDe}`,
    }],
  };
}

const other = (p: Pick) => filler(p)('X');

// ---------------------------------------------------------------- grammar form

const N5_FORMS: Record<string, Build> = {
  formPast: (p) => {
    const a = p.one(withPlace);
    return gap('n5-masu-past', a, 'mashita', ['masu', 'mashou', 'te'], (g) => `${p.one(RECENT)}、${a.place}で${g}。`, 'Es ist schon passiert: 〜ました.');
  },
  formRequest: (p) => gap('n5-te-kudasai', p.one(favours(N5_ACTIVITIES)), 'te', ['dict', 'ta', 'stem'], (g) => `すみませんが、${p.one(SOON)}${g}ください。`, 'Bitte: て-Form + ください.'),
  formMayI: (p) => {
    const a = p.one(withPlace);
    return gap('n5-te-mo-ii', a, 'te', ['dict', 'ta', 'stem'], (g) => `すみません、この${a.place}で${g}もいいですか。`, 'Erlaubnis: て-Form + もいいですか.');
  },
  formNow: (p) => {
    const a = p.one(withPlace);
    return gap('n5-te-iru', a, 'te', ['dict', 'ta', 'stem'], (g) => `${other(p)}は今[いま]、${a.place}で${g}います。`, 'Gerade dabei: て-Form + います.');
  },
  formWish: (p) => gap('n5-tai', p.one(N5_ACTIVITIES), 'stem', ['dict', 'ta', 'te'], (g) => `${p.one(SOON)}、${g}たいです。`, 'Wunsch: ます-Stamm + たいです.'),
  formPlan: (p) => gap('n5-tsumori', p.one(N5_ACTIVITIES), 'dict', ['te', 'stem', 'masu'], (g) => `${p.one(SOON)}、${g}つもりです。`, 'Vorhaben: Grundform + つもりです.'),
  formEver: (p) => {
    const a = p.one(experiences(N5_ACTIVITIES));
    const end = p.one(['ことがありますか', 'ことがありません', 'ことがあります']);
    return gap('n5-ta-koto-ga-aru', a, 'ta', ['te', 'stem', 'masu'], (g) => `${other(p)}は${g}${end}。`, 'Erfahrung: た-Form + ことがある.');
  },
  formCan: (p) => gap('n5-koto-ga-dekiru', p.one(skills(N5_ACTIVITIES)), 'dict', ['te', 'ta', 'stem'], (g) => `${other(p)}は${g}ことができます。`, 'Können: Grundform + ことができる.'),
  formBefore: (p) => {
    const [a, b] = pair(p, DAILY);
    return gap('n5-mae-ato', a, 'dict', ['te', 'ta', 'stem'], (g) => `${p.one(RECENT)}、${g}前[まえ]に、${does(b, 'mashita')}。`, 'Vor 前[まえ]に steht immer die Grundform.');
  },
  formAfter: (p) => {
    const [a, b] = pair(p, DAILY);
    return gap('n5-mae-ato', a, 'ta', ['te', 'dict', 'stem'], (g) => `${p.one(SOON)}、${g}あとで、${does(b, 'masu')}。`, 'Vor あとで steht immer die た-Form.');
  },
  formGo: (p) => {
    const a = p.one(outside);
    return gap('n5-ni-iku', a, 'stem', ['te', 'dict', 'ta'], (g) => `${p.one(SOON)}、${other(p)}と${a.place}へ${g}に行[い]きます。`, 'Zweck: ます-Stamm + に行[い]く.');
  },
  formDont: (p) => {
    const a = p.one(withPlace);
    return gap('n5-nai-de-kudasai', a, 'nai', ['dict', 'ta', 'stem'], (g) => `すみませんが、ここで${g}でください。`, 'Bitte nicht: ない-Form + でください.');
  },
  formTari: (p) => {
    const [a, b] = pair(p, DAILY);
    return gap('n5-tari-tari', b, 'tari', ['te', 'ta', 'dict'], (g) => `${p.one(RECENT)}、${does(a, 'tari')}、${g}しました。`, 'Beispiele aufzählen: 〜たり〜たりする.');
  },
  formNoun: (p) => {
    const [noun, verb] = p.one(MADE);
    return gap('n5-noun-modifier', action('', verb, 'hier vor dem Nomen'), 'ta', ['te', 'stem', 'masu'], (g) => `これは${other(p)}が${p.one(RECENT)}${g}${noun}です。`, 'Vor einem Nomen steht die einfache Form: た für Vergangenes.');
  },
};

const N4_FORMS: Record<string, Build> = {
  formPrepare: (p) => gap('n4-te-oku', p.one(PREPARATIONS), 'te', ['dict', 'ta', 'stem'], (g) => `${p.one(['友達[ともだち]が来[く]る前[まえ]に', 'パーティーの前[まえ]に', 'お客[きゃく]さんが来[く]る前[まえ]に', '両親[りょうしん]が来[く]る前[まえ]に'])}、${g}おきます。`, 'Im Voraus tun: て-Form + おく.'),
  formMust: (p) => gap('n4-nakereba-naranai', p.one(DUTIES), 'nakereba', ['dict', 'nai', 'stem'], (g) => `${p.one(DEADLINES)}までに、${g}なりません。`, 'Müssen: 〜なければなりません.'),
  formNeedNot: (p) => gap('n4-nakute-mo-ii', p.one(DUTIES), 'nakute', ['nai', 'dict', 'stem'], (g) => `まだ時間[じかん]があるから、今日[きょう]は${g}もいいです。`, 'Nicht müssen: 〜なくてもいいです.'),
  formPolite: (p) => gap('n4-te-itadakemasen-ka', p.one(favours(N4_ALL)), 'te', ['dict', 'ta', 'stem'], (g) => `すみませんが、${p.one(SOON)}${g}いただけませんか。`, 'Höfliche Bitte: て-Form + いただけませんか.'),
  formFavour: (p) => gap('n4-ageru-morau-kureru', p.one(favours(N4_ALL)), 'te', ['dict', 'ta', 'stem'], (g) => `${p.one(RECENT)}、${other(p)}が${g}くれました。`, 'Jemand tut etwas für mich: て-Form + くれる.'),
  formIntend: (p) => gap('n4-volitional', p.one(N4_ALL), 'volitional', ['te', 'stem', 'masu'], (g) => `${p.one(SOON)}、${g}と思[おも]っています。`, 'Absicht: 〜(よ)うと思[おも]っています.'),
  formPotential: (p) => {
    const a = p.one(skills(N4_ALL));
    return gap('n4-you-ni-naru', { ...a, object: a.object.replace(/を$/, 'が') }, 'potential', ['te', 'stem', 'ta'], (g) => `${p.one(['たくさん練習[れんしゅう]して', '毎日[まいにち]練習[れんしゅう]して', '去年[きょねん]から練習[れんしゅう]して'])}、${other(p)}は${g}ようになりました。`, 'Neue Fähigkeit: Potentialform + ようになる.');
  },
  formPassive: (p) => {
    const a = p.one(ANNOYANCES);
    const [right, ...wrong] = [verbForm(a.verb, 'passive').replace(/る$/, 'て'), verbForm(a.verb, 'te'), verbForm(a.verb, 'tai').replace(/い$/, 'くて'), verbForm(a.verb, 'nakute')];
    return {
      topics: ['n4-passive'],
      items: [{
        prompt: `${p.one(RECENT)}、${p.one(['弟[おとうと]', '妹[いもうと]', '友達[ともだち]', '隣[となり]の人[ひと]', '子[こ]ども'])}に${a.object}（　）、${p.one(['困[こま]りました', '嫌[いや]でした', '悲[かな]しかったです'])}。`,
        choices: [right, ...wrong],
        explanationDe: `${a.object}${verbForm(a.verb, 'dict')} = ${a.de}. Mit 〜に steht das Passiv: Jemand hat es getan, und ich hatte den Ärger.`,
      }],
    };
  },
  formCausative: (p) => {
    const a = p.one(CHORES);
    return {
      topics: ['n4-causative'],
      items: [{
        prompt: `${p.one(['母[はは]', '父[ちち]'])}は${p.one(RECENT)}、${p.one(['弟[おとうと]', '妹[いもうと]'])}に${a.object}（　）。`,
        choices: [
          verbForm(a.verb, 'causativeTe').replace(/て$/, 'ました'),
          verbForm(a.verb, 'mashita'),
          `${verbForm(a.verb, 'tai')}です`,
          verbForm(a.verb, 'potential').replace(/る$/, 'ました'),
        ],
        explanationDe: `${a.object}${verbForm(a.verb, 'dict')} = ${a.de}. Jemanden etwas tun lassen: 〜に〜を + Kausativ.`,
      }],
    };
  },
  formWhenDone: (p) => gap('n4-tara', p.one(DUTIES), 'tara', ['dict', 'ta', 'masu'], (g) => `${g}、${p.one(['電話[でんわ]してください', '帰[かえ]ってもいいです', '少[すこ]し休[やす]みましょう', 'いっしょに出[で]かけましょう', 'わたしに教[おし]えてください'])}。`, 'Wenn das erledigt ist: 〜たら.'),
  formDone: (p) => gap('n4-te-shimau', p.one(DUTIES), 'te', ['dict', 'ta', 'stem'], (g) => `${other(p)}はもう${g}しまいました。`, 'Ganz fertig: て-Form + しまう.'),
  formAboutTo: (p) => gap('n4-tokoro', p.one([...DAILY, ...DUTIES]), 'dict', ['te', 'stem', 'masu'], (g) => `これから${g}ところですから、${p.one(['あとで電話[でんわ]します', 'ちょっと待[ま]ってください', 'まだ出[で]かけることができません'])}。`, 'Kurz davor: Grundform + ところ.'),
  formJustDone: (p) => gap('n4-bakari', p.one([...DAILY, ...DUTIES]), 'ta', ['stem', 'masu', 'nai'], (g) => `さっき${g}ばかりです。`, 'Gerade erst getan: た-Form + ばかり.'),
  formHabit: (p) => gap('n4-you-ni-suru', p.one(HABITS), 'dict', ['te', 'stem', 'ta'], (g) => `${p.one(['体[からだ]のために', '去年[きょねん]から', '最近[さいきん]', '先生[せんせい]に言[い]われて'])}、毎日[まいにち]${g}ようにしています。`, 'Sich etwas angewöhnen: Grundform + ようにする.'),
  formWhile: (p) => {
    const a = p.one(N4_ALL.filter((x) => x.aside));
    const b = p.one([
      action('音楽[おんがく]を', '聞[き]く', 'Musik hören'), action('歌[うた]を', '歌[うた]う', 'singen'), action('コーヒーを', '飲[の]む', 'Kaffee trinken'),
      action('ラジオを', '聞[き]く', 'Radio hören'), action('友達[ともだち]と', '話[はな]す', 'mit Freunden reden'), action('テレビを', '見[み]る', 'fernsehen'),
    ]);
    return gap('n4-nagara', b, 'stem', ['dict', 'te', 'ta'], (g) => `${other(p)}は${g}ながら、${does(a, 'te')}います。`, 'Gleichzeitig: ます-Stamm + ながら.');
  },
  formWhether: (p) => {
    const f = filler(p);
    const a = p.one(N4_ALL);
    return {
      topics: ['n4-ka-dou-ka'],
      items: [{
        prompt: f(`Xが${p.one(SOON)}、${does(a, 'dict')}（　）、${p.one(['知[し]っていますか', 'まだ分[わ]かりません', '聞[き]いてみましょう'])}。`),
        choices: ['かどうか', 'までに', 'ながら', 'だけで'],
        explanationDe: `„Ob oder ob nicht“: かどうか. ${a.object}${a.verb} = ${a.de}.`,
      }],
    };
  },
};

// ---------------------------------------------------------------- sentence order

/** `tiles` allow only one order at the star; the last tile would be too easy. */
function order(p: Pick, topic: string, before: string, tiles: string[], after: string, de: string): GeneratedText | null {
  if (new Set(tiles).size < 4) return null;
  const star = p.one([1, 2]);
  const blanks = tiles.map((_, i) => (i === star ? '＿★＿' : '＿＿＿')).join(' ');
  return {
    // The same point may also be asked once as a form.
    topics: [`${topic}-order`],
    items: [{
      prompt: `${before} ${blanks}${after}`.trim(),
      choices: [tiles[star], ...tiles.filter((_, i) => i !== star)],
      explanationDe: `${before}${tiles.join('')}${after} (${de})`,
    }],
  };
}

const N5_ORDERS: Record<string, Build> = {
  orderNoun: (p) => {
    const [noun, verb] = p.one(MADE);
    return order(p, 'n5-noun-modifier', `これは${other(p)}が`, [p.one(RECENT), verbForm(verb, 'ta'), noun, 'です'], '。', 'Der Satz vor dem Nomen beschreibt es.');
  },
  orderBefore: (p) => {
    const [a, b] = pair(p, DAILY);
    return order(p, 'n5-mae-ato', `${p.one(SOON)}、`, [a.object, a.verb, '前[まえ]に', does(b, 'masu')], '。', `erst ${b.de}, dann ${a.de}`);
  },
  orderAfter: (p) => {
    const [a, b] = pair(p, DAILY);
    return order(p, 'n5-te-kara', `${p.one(RECENT)}、`, [a.object, verbForm(a.verb, 'te'), 'から', does(b, 'mashita')], '。', `erst ${a.de}, dann ${b.de}`);
  },
  orderEver: (p) => {
    const a = p.one(experiences(N5_ACTIVITIES));
    return order(p, 'n5-ta-koto-ga-aru', `${other(p)}は`, [a.object, verbForm(a.verb, 'ta'), 'ことが', p.one(['あります', 'ありません', 'ありますか'])], '。', `Erfahrung: ${a.de}`);
  },
  orderCan: (p) => {
    const a = p.one(skills(N5_ACTIVITIES));
    return order(p, 'n5-koto-ga-dekiru', `${other(p)}は`, [a.object, a.verb, 'ことが', p.one(['できます', 'できません', 'できますか'])], '。', `Können: ${a.de}`);
  },
  orderPlan: (p) => {
    const a = p.one(N5_ACTIVITIES);
    return order(p, 'n5-tsumori', `${p.one(SOON)}、`, [a.object, a.verb, 'つもり', 'です'], '。', `Vorhaben: ${a.de}`);
  },
  orderLike: (p) => {
    const a = p.one(N5_ACTIVITIES.filter((x) => !['昼[ひる]ごはんを', '靴[くつ]を', '宿題[しゅくだい]を'].includes(x.object)));
    return order(p, 'n5-no-ga-verb', `${other(p)}は`, [a.object, a.verb, 'のが', p.one(['好[す]きです', '大好[だいす]きです', 'あまり好[す]きじゃありません'])], '。', `mögen: ${a.de}`);
  },
};

const N4_ORDERS: Record<string, Build> = {
  orderMust: (p) => {
    const a = p.one(DUTIES);
    return order(p, 'n4-nakereba-naranai', `${p.one(DEADLINES)}までに`, [a.object, verbForm(a.verb, 'nakereba'), 'ならないと', '思[おも]います'], '。', `müssen: ${a.de}`);
  },
  orderAbility: (p) => {
    const a = p.one(skills(N4_ALL));
    return order(p, 'n4-you-ni-naru', `${other(p)}は`, [a.object.replace(/を$/, 'が'), verbForm(a.verb, 'potential'), 'ように', 'なりました'], '。', `inzwischen können: ${a.de}`);
  },
  orderIntend: (p) => {
    const a = p.one(N4_ALL);
    return order(p, 'n4-volitional', `${p.one(SOON)}、`, [a.object, verbForm(a.verb, 'volitional'), 'と', '思[おも]っています'], '。', `Absicht: ${a.de}`);
  },
  orderHelper: (p) => {
    const a = p.one(favours(N4_ALL));
    return order(p, 'n4-ageru-morau-kureru', `${p.one(RECENT)}、`, [a.object, verbForm(a.verb, 'te'), 'くれた', 'のは'], `${other(p)}です。`, `Wer hat geholfen? ${a.de}`);
  },
  orderJust: (p) => {
    const [noun, verb] = p.one(MADE.filter(([, v]) => !v.startsWith('着')));
    return order(p, 'n4-bakari', `これは${other(p)}が`, ['さっき', verbForm(verb, 'ta'), 'ばかりの', noun], 'です。', 'gerade erst: た-Form + ばかり');
  },
  orderWhether: (p) => {
    const a = p.one(N4_ALL);
    return order(p, 'n4-ka-dou-ka', `${other(p)}が`, [a.object, a.verb, 'かどうか', p.one(['分[わ]かりません', '知[し]りません', '聞[き]いてください'])], '。', `ob oder ob nicht: ${a.de}`);
  },
  orderAbout: (p) => {
    const a = p.one([...DAILY, ...DUTIES]);
    return order(p, 'n4-tokoro', p.one(['今[いま]から', 'これから', 'ちょうど今[いま]から']), [a.object, a.verb, 'ところ', 'です'], '。', `kurz davor: ${a.de}`);
  },
  orderPolite: (p) => {
    const a = p.one(favours(N4_ALL));
    return order(p, 'n4-te-itadakemasen-ka', p.one(['すみませんが、', '悪[わる]いんですが、', '明日[あした]、']), [a.object, verbForm(a.verb, 'te'), 'いただけ', 'ませんか'], '。', `höfliche Bitte: ${a.de}`);
  },
};

export const FORM_TEMPLATES: ExamTemplate[] = [
  ...templates('N5', 'grammarForm', N5_FORMS),
  ...templates('N4', 'grammarForm', N4_FORMS),
  ...templates('N5', 'sentenceOrder', N5_ORDERS),
  ...templates('N4', 'sentenceOrder', N4_ORDERS),
];
