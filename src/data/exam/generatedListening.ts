import { ExamQuestion } from './examTypes';
import { verbForm } from './generatedLanguage';
import {
  DAYS,
  minutes,
  MONTHS,
  PEOPLE,
  Pick,
  printedTime,
  printedYen,
  spokenTime,
  spokenYen,
  THINGS,
  versions,
  WEEKDAYS,
} from './generatorTools';

const F_AND_M = '女[おんな]の人[ひと]と男[おとこ]の人[ひと]が話[はな]しています。';
const WOMAN = '女[おんな]の人[ひと]';
const MAN = '男[おとこ]の人[ひと]';
const AT_SHOP = '店[みせ]で女[おんな]の人[ひと]と店[みせ]の人[ひと]が話[はな]しています。';

type Action = [object: string, verb: string];
const act = ([object, verb]: Action, form: Parameters<typeof verbForm>[1]) => `${object}${verbForm(verb, form)}`;

// ---------------------------------------------------------------- N5: what is to be done?

const N5_TASKS: [string, (p: Pick) => ReturnType<Parameters<typeof versions>[4]>][] = [
  ['meet', (p) => {
    const first = p.one([9, 9.5, 10, 10.5, 11, 13, 13.5, 14]);
    const later = first + p.one([0.5, 1, 1.5]);
    const place = p.one(['駅[えき]の前[まえ]', '図書館[としょかん]の前[まえ]', '学校[がっこう]の前[まえ]', '銀行[ぎんこう]の前[まえ]']);
    const plan = p.one(['映画[えいが]を見[み]ませんか', '買[か]い物[もの]に行[い]きませんか', 'テニスをしませんか', '写真[しゃしん]を撮[と]りに行[い]きませんか']);
    const day = p.one(['土曜日[どようび]', '日曜日[にちようび]', '明日[あした]']);
    return {
      situation: F_AND_M,
      lines: [
        `F:${day}、いっしょに${plan}。`,
        'M:いいですね。何時[なんじ]に会[あ]いましょうか。',
        `F:${spokenTime(first)}はどうですか。`,
        `M:${spokenTime(first)}はちょっと早[はや]いです。${spokenTime(later)}でもいいですか。`,
        `F:ええ。じゃ、${place}で会[あ]いましょう。`,
      ],
      items: [{
        prompt: '二人[ふたり]は何時[なんじ]に会[あ]いますか。',
        choices: [later, first, later + 1, first - 0.5].map(spokenTime),
        explanationDe: `${spokenTime(first)} ist zu früh, deshalb treffen sie sich um ${spokenTime(later)}.`,
      }],
    };
  }],
  ['shopping', (p) => {
    const [a, b, c] = p.some(['卵[たまご]', '牛乳[ぎゅうにゅう]', 'パン', '野菜[やさい]', '果物[くだもの]', '魚[さかな]', 'お茶[ちゃ]', '砂糖[さとう]', '肉[にく]'], 3);
    return {
      situation: F_AND_M,
      lines: [
        `F:スーパーへ行[い]きますか。${a}と${b}を買[か]ってきてください。`,
        `M:${b}はまだたくさんありますよ。`,
        `F:そうですか。じゃ、${b}は要[い]りません。あ、でも、${c}がもうありません。`,
        `M:分[わ]かりました。${c}も買[か]いますね。`,
      ],
      items: [{
        prompt: `${MAN}は何[なに]を買[か]いますか。`,
        choices: [`${a}と${c}`, `${a}と${b}`, `${b}と${c}`, `${a}だけ`],
        explanationDe: `${b} ist noch da, ${c} kommt dazu.`,
      }],
    };
  }],
  ['order', (p) => {
    const food = p.one(['ケーキ', 'サンドイッチ', 'アイスクリーム', 'パン']);
    const drink = p.one(['コーヒー', '紅茶[こうちゃ]', 'ジュース', 'お茶[ちゃ]']);
    const n = p.one([1, 2, 3]);
    const [m, changed] = p.some([1, 2, 3, 4], 2);
    const list = (x: number, y: number) => `${food}${THINGS[x]}と${drink}${THINGS[y]}`;
    return {
      situation: '喫茶店[きっさてん]で男[おとこ]の人[ひと]と店[みせ]の人[ひと]が話[はな]しています。',
      lines: [
        'F:何[なに]にしますか。',
        `M:${food}を${THINGS[n]}と、${drink}を${THINGS[m]}ください。`,
        `F:${food}が${THINGS[n]}、${drink}が${THINGS[m]}ですね。`,
        `M:あ、すみません。${drink}は${THINGS[changed]}お願[ねが]いします。`,
      ],
      items: [{
        prompt: `店[みせ]の人[ひと]は何[なに]を持[も]って来[き]ますか。`,
        choices: [list(n, changed), list(n, m), list(changed, n), list(n + 1, changed), list(m, changed)],
        explanationDe: `Am Ende ändert der Mann die Zahl der Getränke: ${drink} ${THINGS[changed]}.`,
      }],
    };
  }],
  ['weekday', (p) => {
    const [first, second, third, other] = p.some(WEEKDAYS.slice(0, 6), 4);
    const plan = p.one(['昼[ひる]ごはんを食[た]べませんか', '図書館[としょかん]で勉強[べんきょう]しませんか', 'プールへ行[い]きませんか', '日本語[にほんご]を練習[れんしゅう]しませんか']);
    const [why, whyNot] = p.some(['友達[ともだち]に会[あ]います', '病院[びょういん]へ行[い]きます', 'アルバイトがあります', '母[はは]と買[か]い物[もの]に行[い]きます'], 2);
    return {
      situation: F_AND_M,
      lines: [
        `F:来週[らいしゅう]、いっしょに${plan}。${first}はどうですか。`,
        `M:すみません、${first}は${why}。${second}はどうですか。`,
        `F:${second}はわたしが${whyNot}。`,
        `M:じゃ、${third}は？`,
        'F:ええ、大丈夫[だいじょうぶ]です。',
      ],
      items: [{
        prompt: '二人[ふたり]は何曜日[なんようび]に会[あ]いますか。',
        choices: [third, first, second, other],
        explanationDe: `Am ersten Tag kann der Mann nicht, am zweiten die Frau nicht. Es bleibt ${third}.`,
      }],
    };
  }],
  ['first', (p) => {
    const [a, b, c, d] = p.some<Action>([
      ['部屋[へや]を', '掃除[そうじ]する'],
      ['飲[の]み物[もの]を', '買[か]う'],
      ['料理[りょうり]を', '作[つく]る'],
      ['お皿[さら]を', '洗[あら]う'],
      ['いすを', '並[なら]べる'],
      ['友達[ともだち]に', '電話[でんわ]する'],
    ], 4);
    return {
      situation: '家[いえ]で女[おんな]の人[ひと]と男[おとこ]の人[ひと]が話[はな]しています。',
      lines: [
        `F:もうすぐみんなが来[き]ますね。わたしは${act(a, 'masu')}。`,
        `M:じゃ、わたしは${act(b, 'masu')}。`,
        `F:あ、その前[まえ]に、${act(c, 'te')}ください。`,
        'M:はい、分[わ]かりました。',
      ],
      items: [{
        prompt: `${MAN}ははじめに何[なに]をしますか。`,
        choices: [c, b, a, d].map((x) => `${act(x, 'masu')}。`),
        explanationDe: `その前[まえ]に = davor. Zuerst also: ${act(c, 'dict')}.`,
      }],
    };
  }],
  ['bring', (p) => {
    const place = p.one(['動物園[どうぶつえん]', '大[おお]きい公園[こうえん]', '山[やま]', '海[うみ]']);
    const [a, b] = p.some(['飲[の]み物[もの]', '帽子[ぼうし]', 'ノート', '鉛筆[えんぴつ]', '地図[ちず]'], 2);
    const [c, why] = p.one([
      ['お弁当[べんとう]', '昼[ひる]ごはんはレストランで食[た]べます'],
      ['傘[かさ]', '明日[あした]はいい天気[てんき]です'],
      ['カメラ', '写真[しゃしん]はわたしが撮[と]ります'],
      ['お金[かね]', '電車[でんしゃ]の切符[きっぷ]はもう買[か]いました'],
    ]);
    return {
      situation: '先生[せんせい]が学生[がくせい]に話[はな]しています。',
      lines: [
        `F:明日[あした]はみんなで${place}へ行[い]きます。${why}から、${c}は要[い]りません。`,
        `F:${a}と${b}を忘[わす]れないでくださいね。`,
        'F:九時[くじ]に学校[がっこう]へ来[き]てください。',
      ],
      items: [{
        prompt: '学生[がくせい]は明日[あした]、何[なに]を持[も]って行[い]きますか。',
        choices: [`${a}と${b}`, `${a}と${c}`, `${b}と${c}`, `${c}だけ`],
        explanationDe: `要[い]りません heißt „nicht nötig“ und gilt für ${c}.`,
      }],
    };
  }],
  ['transport', (p) => {
    const ways: [string, string][] = [
      ['バス', 'バスは時間[じかん]がかかります'],
      ['タクシー', 'タクシーは高[たか]いです'],
      ['電車[でんしゃ]', '電車[でんしゃ]は今[いま]、人[ひと]が多[おお]いです'],
      ['自転車[じてんしゃ]', '自転車[じてんしゃ]はちょっと疲[つか]れます'],
      ['地下鉄[ちかてつ]', '地下鉄[ちかてつ]の駅[えき]は遠[とお]いです'],
    ];
    const [a, b, c, d] = p.some(ways, 4);
    const place = p.one(['美術館[びじゅつかん]', 'デパート', '映画館[えいがかん]', '大使館[たいしかん]']);
    return {
      situation: F_AND_M,
      lines: [
        `F:${place}まで何[なに]で行[い]きましょうか。${a[0]}はどうですか。`,
        `M:${a[1]}よ。${b[0]}で行[い]きませんか。`,
        `F:でも、${b[1]}。${c[0]}は？`,
        'M:そうですね。そうしましょう。',
      ],
      items: [{
        prompt: '二人[ふたり]は何[なに]で行[い]きますか。',
        choices: [c, a, b, d].map((x) => x[0]),
        explanationDe: `${a[1]}. ${b[1]}. Sie nehmen ${c[0]}.`,
      }],
    };
  }],
  ['way', (p) => {
    const place = p.one(['銀行[ぎんこう]', '郵便局[ゆうびんきょく]', '病院[びょういん]', '交番[こうばん]', 'ホテル']);
    const corner = p.one([1, 2, 3]);
    const side = p.one(['右[みぎ]', '左[ひだり]']);
    const mark = p.one(['花屋[はなや]の隣[となり]', '喫茶店[きっさてん]の前[まえ]', '公園[こうえん]の隣[となり]', 'スーパーの前[まえ]']);
    const other = side === '右[みぎ]' ? '左[ひだり]' : '右[みぎ]';
    const text = (n: number, s: string) => `${['', '一[ひと]つ目[め]', '二[ふた]つ目[め]', '三[みっ]つ目[め]'][n]}の角[かど]を${s}に曲[ま]がります。`;
    const wrongCorner = corner === 2 ? p.one([1, 3]) : 2;
    return {
      situation: '道[みち]で女[おんな]の人[ひと]と男[おとこ]の人[ひと]が話[はな]しています。',
      lines: [
        `F:すみません、${place}はどこですか。`,
        `M:この道[みち]をまっすぐ行[い]って、${text(corner, side).replace('曲[ま]がります。', '曲[ま]がってください。')}`,
        `F:${side}ですね。`,
        `M:ええ。${mark}ですよ。`,
      ],
      items: [{
        prompt: `${WOMAN}はどう行[い]きますか。`,
        choices: [text(corner, side), text(corner, other), text(wrongCorner, side), text(wrongCorner, other)],
        explanationDe: `Der Weg: ${text(corner, side)}`,
      }],
    };
  }],
  ['colour', (p) => {
    const item = p.one(['かばん', '帽子[ぼうし]', '傘[かさ]', 'シャツ', '靴[くつ]']);
    const [a, b, c] = p.some(['赤[あか]い', '白[しろ]い', '黒[くろ]い', '青[あお]い', '黄色[きいろ]い'], 3);
    const [low, mid, high] = p.one([[1500, 2000, 3500], [1200, 1800, 2600], [2500, 3000, 4800], [900, 1600, 2400]]);
    return {
      situation: AT_SHOP,
      lines: [
        `F:すみません、この${a}${item}はいくらですか。`,
        `M:${spokenYen(high)}です。`,
        'F:ちょっと高[たか]いですね。もっと安[やす]いのはありませんか。',
        `M:${b}のは${spokenYen(mid)}、${c}のは${spokenYen(low)}です。`,
        `F:じゃ、いちばん安[やす]いのをください。`,
      ],
      items: [{
        prompt: `${WOMAN}はどれを買[か]いますか。`,
        choices: [`${c}${item}`, `${b}${item}`, `${a}${item}`, `${b}${item}と${c}${item}`],
        explanationDe: `Am billigsten ist ${c}${item} für ${printedYen(low)}.`,
      }],
    };
  }],
];

// ---------------------------------------------------------------- N5: one detail

const N5_POINTS: typeof N5_TASKS = [
  ['phone', (p) => {
    const kana = ['ゼロ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
    const [a, b, c, d, e, f, g] = p.some([1, 2, 3, 4, 5, 6, 7, 8, 9], 7);
    const say = (digits: number[]) => digits.map((n) => kana[n]).join('、');
    const place = p.one(['病院[びょういん]', '学校[がっこう]', 'レストラン', '図書館[としょかん]']);
    return {
      situation: F_AND_M,
      lines: [
        `F:${place}の電話番号[でんわばんごう]は何番[なんばん]ですか。`,
        `M:${say([a, b, c])}の、${say([d, e, f, g])}です。`,
        `F:${say([a, b, c])}の、${say([d, f, e, g])}ですね。`,
        `M:いいえ、${say([d, e, f, g])}です。`,
      ],
      items: [{
        prompt: `${place}の電話番号[でんわばんごう]は何番[なんばん]ですか。`,
        choices: [[a, b, c, d, e, f, g], [a, b, c, d, f, e, g], [a, c, b, d, e, f, g], [a, b, c, d, e, g, f]].map((n) => `${n.slice(0, 3).join('')}-${n.slice(3).join('')}`),
        explanationDe: 'Der Mann berichtigt am Ende die letzten vier Ziffern.',
      }],
    };
  }],
  ['absent', (p) => {
    const event = p.one(['パーティー', '授業[じゅぎょう]', '練習[れんしゅう]']);
    const [no, no2] = p.some([
      ['忙[いそが]しかったですか', '暇[ひま]でした', '忙[いそが]しかったからです。'],
      ['頭[あたま]が痛[いた]かったですか', '元気[げんき]でした', '頭[あたま]が痛[いた]かったからです。'],
      ['場所[ばしょ]が分[わ]かりませんでしたか', '場所[ばしょ]は分[わ]かりました', '場所[ばしょ]が分[わ]からなかったからです。'],
      ['お金[かね]がありませんでしたか', 'お金[かね]はありました', 'お金[かね]がなかったからです。'],
    ], 2);
    const [yes, other] = p.some([
      ['国[くに]から母[はは]が来[き]ました', '国[くに]からお母[かあ]さんが来[き]たからです。'],
      ['電車[でんしゃ]が来[き]ませんでした', '電車[でんしゃ]が来[こ]なかったからです。'],
      ['弟[おとうと]が病気[びょうき]になりました', '弟[おとうと]さんが病気[びょうき]になったからです。'],
      ['家[いえ]の鍵[かぎ]をなくしました', '家[いえ]の鍵[かぎ]をなくしたからです。'],
    ], 2);
    return {
      situation: F_AND_M,
      lines: [
        `F:昨日[きのう]の${event}に来[き]ませんでしたね。${no[0]}。`,
        `M:いいえ、${no[1]}。でも、${yes[0]}。`,
        'F:そうですか。分[わ]かりました。',
      ],
      items: [{
        prompt: `${MAN}は昨日[きのう]、どうして来[き]ませんでしたか。`,
        choices: [yes[1], no[2], other[1], no2[2]],
        explanationDe: `Nach でも kommt der wahre Grund: ${yes[0]}.`,
      }],
    };
  }],
  ['family', (p) => {
    const [a, b] = p.some(['兄[あに]', '姉[あね]', '弟[おとうと]', '妹[いもうと]'], 2);
    const [n, m] = [p.one([1, 2]), p.one([1, 2])];
    const total = 3 + n + m;
    return {
      situation: F_AND_M,
      lines: [
        'F:ご家族[かぞく]は何人[なんにん]ですか。',
        `M:父[ちち]と母[はは]と、${a}が${PEOPLE[n]}、${b}が${PEOPLE[m]}います。それから、わたしです。`,
        'F:にぎやかですね。',
      ],
      items: [{
        prompt: `${MAN}の家族[かぞく]は何人[なんにん]ですか。`,
        choices: [PEOPLE[total], PEOPLE[total - 1], PEOPLE[total - 2], PEOPLE[total + 1]],
        explanationDe: `Eltern (2) + Geschwister (${n + m}) + er selbst (1) = ${total}.`,
      }],
    };
  }],
  ['where', (p) => {
    const item = p.one(['鍵[かぎ]', '眼鏡[めがね]', '財布[さいふ]', '辞書[じしょ]', '切符[きっぷ]']);
    const [a, b, c, d] = p.some(['机[つくえ]の上[うえ]', 'かばんの中[なか]', 'いすの下[した]', 'テレビの前[まえ]', 'ベッドの上[うえ]', '本棚[ほんだな]の中[なか]'], 4);
    return {
      situation: F_AND_M,
      lines: [
        `F:わたしの${item}を見[み]ませんでしたか。`,
        `M:${a}にありませんか。`,
        `F:ええ、ありません。${b}も見[み]ましたが、ありませんでした。`,
        `M:あ、${c}にありますよ。`,
        'F:あ、本当[ほんとう]だ。ありがとうございます。',
      ],
      items: [{
        prompt: `${item}はどこにありましたか。`,
        choices: [c, a, b, d],
        explanationDe: `Gefunden hat es der Mann: ${c}.`,
      }],
    };
  }],
  ['sunday', (p) => {
    const out = p.one(['山[やま]に登[のぼ]りました', '海[うみ]で泳[およ]ぎました', 'テニスをしました', '公園[こうえん]を散歩[さんぽ]しました']);
    const [did, x, y] = p.some(['家[いえ]で本[ほん]を読[よ]みました', '映画[えいが]を見[み]ました', '部屋[へや]を掃除[そうじ]しました', '友達[ともだち]と料理[りょうり]を作[つく]りました', '家[いえ]で音楽[おんがく]を聞[き]きました'], 3);
    const weather = p.one(['雨[あめ]が降[ふ]っていました', '風[かぜ]がとても強[つよ]かったです', 'とても寒[さむ]かったです']);
    return {
      situation: F_AND_M,
      lines: [
        `F:日曜日[にちようび]は${out}か。`,
        `M:いいえ、${weather}から、${did}。`,
        'F:そうですか。わたしは家族[かぞく]と家[いえ]にいました。',
      ],
      items: [{
        prompt: `${MAN}は日曜日[にちようび]に何[なに]をしましたか。`,
        choices: [did, out, x, y].map((s) => `${s}。`),
        explanationDe: `Wegen des Wetters fiel der Plan aus: ${did}.`,
      }],
    };
  }],
  ['date', (p) => {
    const month = p.one([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const [a, b] = p.one([[4, 8], [8, 4], [1, 7], [2, 20], [3, 6], [6, 3], [5, 9], [9, 5], [10, 20], [14, 4], [7, 1], [20, 10]]);
    const who = p.one(['妹[いもうと]', '弟[おとうと]', '母[はは]', '兄[あに]']);
    const otherMonth = month === 12 ? 11 : month + 1;
    const date = (m: number, d: number) => `${MONTHS[m]}${DAYS[d]}`;
    return {
      situation: F_AND_M,
      lines: [
        `F:お誕生日[たんじょうび]は${MONTHS[month]}${DAYS[a]}ですか。`,
        `M:いいえ、${DAYS[a]}は${who}の誕生日[たんじょうび]です。わたしは${DAYS[b]}です。`,
        `F:同[おな]じ月[つき]ですね。`,
      ],
      items: [{
        prompt: `${MAN}の誕生日[たんじょうび]はいつですか。`,
        choices: [date(month, b), date(month, a), date(otherMonth, b), date(otherMonth, a)],
        explanationDe: `${DAYS[b]} ist der ${b}., ${DAYS[a]} der ${a}.`,
      }],
    };
  }],
  ['duration', (p) => {
    const ride = p.one([10, 15, 20, 25, 30, 40]);
    const walk = p.one([5, 10, 15]);
    const by = p.one(['バス', '電車[でんしゃ]', '地下鉄[ちかてつ]']);
    const to = p.one(['学校[がっこう]', '会社[かいしゃ]', '大学[だいがく]']);
    const total = ride + walk;
    return {
      situation: F_AND_M,
      lines: [
        `F:家[いえ]から${to}まで近[ちか]いですか。`,
        `M:いいえ。${by}に${minutes(ride)}乗[の]って、それから${minutes(walk)}歩[ある]きます。`,
        'F:毎日[まいにち]大変[たいへん]ですね。',
      ],
      items: [{
        prompt: `家[いえ]から${to}までどのぐらいかかりますか。`,
        choices: [total, ride, total + 10, walk, total + 5].map(minutes),
        explanationDe: `${ride} + ${walk} = ${total} Minuten.`,
      }],
    };
  }],
  ['sum', (p) => {
    const [a, priceA] = p.one<[string, number]>([['ケーキ', 300], ['ケーキ', 350], ['サンドイッチ', 400], ['アイスクリーム', 200]]);
    const [b, priceB] = p.one<[string, number]>([['コーヒー', 250], ['ジュース', 200], ['お茶[ちゃ]', 150], ['牛乳[ぎゅうにゅう]', 100]]);
    const [n, m] = p.one([[2, 1], [1, 2], [2, 2], [3, 1]]);
    const total = n * priceA + m * priceB;
    return {
      situation: AT_SHOP,
      lines: [
        `F:${a}と${b}はいくらですか。`,
        `M:${a}は${spokenYen(priceA)}、${b}は${spokenYen(priceB)}です。`,
        `F:じゃ、${a}を${THINGS[n]}と${b}を${THINGS[m]}ください。`,
      ],
      items: [{
        prompt: `${WOMAN}はいくら払[はら]いますか。`,
        choices: [total, priceA + priceB, m * priceA + n * priceB, total + 100, total - 50].map(printedYen),
        explanationDe: `${n} × ${priceA} + ${m} × ${priceB} = ${total} Yen.`,
      }],
    };
  }],
  ['season', (p) => {
    const seasons: [string, string, string][] = [
      ['春[はる]', '風[かぜ]が強[つよ]いです', '花[はな]がきれいです'],
      ['夏[なつ]', 'とても暑[あつ]いです', '海[うみ]で泳[およ]ぐことができます'],
      ['秋[あき]', '雨[あめ]が多[おお]いです', '涼[すず]しくて、食[た]べ物[もの]がおいしいです'],
      ['冬[ふゆ]', 'とても寒[さむ]いです', '雪[ゆき]がきれいです'],
    ];
    const [yes, asked, x, y] = p.some(seasons, 4);
    return {
      situation: F_AND_M,
      lines: [
        `F:季節[きせつ]の中[なか]で、${asked[0]}がいちばん好[す]きですか。`,
        `M:いいえ、${asked[0]}は${asked[1]}から、あまり好[す]きじゃありません。`,
        'F:じゃ、いつが好[す]きですか。',
        `M:${yes[0]}です。${yes[2]}から。`,
        `F:そうですか。わたしは${x[0]}がいちばんいいです。`,
      ],
      items: [{
        prompt: `${MAN}はどの季節[きせつ]がいちばん好[す]きですか。`,
        choices: [yes, asked, x, y].map((s) => s[0]),
        explanationDe: `Er sagt ${yes[0]}, die Frau mag ${x[0]}.`,
      }],
    };
  }],
];

// ---------------------------------------------------------------- N4: what is to be done?

const N4_TASKS: typeof N5_TASKS = [
  ['meeting', (p) => {
    const before = p.one([10, 11, 13, 14, 15]);
    const now = before + p.one([1, 1.5, 2]);
    const [oldRoom, room] = p.some(['二階[にかい]の会議室[かいぎしつ]', '三階[さんがい]の会議室[かいぎしつ]', '五階[ごかい]の会議室[かいぎしつ]', '一階[いっかい]の応接室[おうせつしつ]'], 2);
    const why = p.one(['ほかの会議[かいぎ]で使[つか]う', '今[いま]工事[こうじ]をしている', '椅子[いす]が足[た]りない']);
    const text = (t: number, r: string) => `${spokenTime(t)}に${r}へ行[い]きます。`;
    return {
      situation: '会社[かいしゃ]で男[おとこ]の人[ひと]と女[おんな]の人[ひと]が話[はな]しています。',
      lines: [
        `M:明日[あした]の会議[かいぎ]ですが、${spokenTime(before)}から${spokenTime(now)}に変[か]わりました。`,
        `F:分[わ]かりました。場所[ばしょ]は${oldRoom}のままですか。`,
        `M:いえ、あそこは${why}ので、${room}になりました。`,
        'F:じゃ、ほかの人[ひと]にも伝[つた]えておきます。',
      ],
      items: [{
        prompt: `${WOMAN}は明日[あした]、何時[なんじ]にどこへ行[い]きますか。`,
        choices: [text(now, room), text(before, room), text(now, oldRoom), text(before, oldRoom)],
        explanationDe: `Uhrzeit und Raum haben sich geändert: ${text(now, room)}`,
      }],
    };
  }],
  ['office', (p) => {
    const [a, b, c, d] = p.some<Action>([
      ['書類[しょるい]を', 'コピーする'],
      ['会議室[かいぎしつ]を', '予約[よやく]する'],
      ['お客[きゃく]さんに', '電話[でんわ]する'],
      ['いすを', '並[なら]べる'],
      ['部屋[へや]を', '片付[かたづ]ける'],
      ['飲[の]み物[もの]を', '用意[ようい]する'],
    ], 4);
    const who = p.one(['木村[きむら]さん', '森[もり]さん', '山下[やました]さん']);
    return {
      situation: '会社[かいしゃ]で女[おんな]の人[ひと]と課長[かちょう]が話[はな]しています。',
      lines: [
        `F:課長[かちょう]、会議[かいぎ]の準備[じゅんび]ですが、${act(a, 'te')}おきましょうか。`,
        `M:それは${who}がもうやってくれたよ。`,
        `F:では、${act(b, 'te')}おきます。`,
        `M:ああ、それは明日[あした]でも間[ま]に合[あ]うよ。それより、今日[きょう]中[じゅう]に${act(c, 'te')}くれないか。`,
        'F:はい、分[わ]かりました。',
      ],
      items: [{
        prompt: `${WOMAN}は今日[きょう]、何[なに]をしますか。`,
        choices: [c, b, a, d].map((x) => `${act(x, 'masu')}。`),
        explanationDe: `Das erste ist erledigt, das zweite hat Zeit bis morgen. Heute: ${act(c, 'dict')}.`,
      }],
    };
  }],
  ['party', (p) => {
    const [a, b, c, d] = p.some(['飲[の]み物[もの]', 'ケーキ', '果物[くだもの]', 'お皿[さら]', '花[はな]', 'お菓子[かし]'], 4);
    const [x, y] = p.some(['木村[きむら]さん', '佐藤[さとう]さん', '森[もり]さん', 'リンさん'], 2);
    return {
      situation: F_AND_M,
      lines: [
        `M:土曜日[どようび]のパーティーに、${a}を持[も]って行[い]きましょうか。`,
        `F:ありがとうございます。でも、${a}は${x}が持[も]って来[き]てくれるそうです。`,
        `M:そうですか。じゃ、${b}は？`,
        `F:${b}は${y}に頼[たの]みました。それより、${c}が足[た]りないかもしれないので、お願[ねが]いしてもいいですか。`,
        'M:もちろんです。',
      ],
      items: [{
        prompt: `${MAN}はパーティーに何[なに]を持[も]って行[い]きますか。`,
        choices: [c, a, b, d],
        explanationDe: `${a} und ${b} bringen andere mit. Fehlen könnte ${c}.`,
      }],
    };
  }],
  ['course', (p) => {
    const days = p.some(WEEKDAYS, 4);
    const times = ['午前[ごぜん]', '午後[ごご]', '夜[よる]'];
    const slots = [0, 1, 2].map((i) => `${days[i]}の${p.one(times)}`);
    const [free, busy1, busy2] = p.some([0, 1, 2], 3);
    const subject = p.one(['料理[りょうり]', 'ピアノ', '英語[えいご]の会話[かいわ]', '生[い]け花[ばな]', '柔道[じゅうどう]']);
    const [why1, why2] = p.some(['仕事[しごと]があります', '子[こ]どもを病院[びょういん]へ連[つ]れて行[い]かなければなりません', '大学[だいがく]の授業[じゅぎょう]があります', '母[はは]の手伝[てつだ]いをすることになっています'], 2);
    return {
      situation: '女[おんな]の人[ひと]と教室[きょうしつ]の人[ひと]が電話[でんわ]で話[はな]しています。',
      lines: [
        `F:${subject}を習[なら]いたいんですが、いつクラスがありますか。`,
        `M:${slots[0]}と、${slots[1]}と、${slots[2]}です。`,
        `F:${days[busy1]}は${why1}し、${days[busy2]}は${why2}。`,
        'M:では、もう一[ひと]つのクラスはいかがですか。',
        'F:はい、そのクラスなら通[かよ]えそうです。',
      ],
      items: [{
        prompt: `${WOMAN}はいつ教室[きょうしつ]に行[い]きますか。`,
        choices: [slots[free], slots[busy1], slots[busy2], `${days[3]}の${p.one(times)}`],
        explanationDe: `Zwei Termine fallen weg, übrig bleibt ${slots[free]}.`,
      }],
    };
  }],
  ['home', (p) => {
    const [a, b, c, d] = p.some<Action>([
      ['お風呂[ふろ]を', '洗[あら]う'],
      ['ごみを', '出[だ]す'],
      ['皿[さら]を', '洗[あら]う'],
      ['部屋[へや]を', '片付[かたづ]ける'],
      ['庭[にわ]の花[はな]に水[みず]を', 'やる'],
      ['牛乳[ぎゅうにゅう]を', '買[か]う'],
      ['洗濯物[せんたくもの]を', '入[い]れる'],
    ], 4);
    return {
      situation: '家[いえ]でお母[かあ]さんと男[おとこ]の子[こ]が話[はな]しています。',
      lines: [
        `F:ねえ、${act(a, 'te')}くれない？`,
        `M:うん、いいよ。でも、先[さき]に${act(b, 'te')}もいい？ さっき頼[たの]まれたから。`,
        `F:それは晩[ばん]ごはんの後[あと]でいいよ。あ、その前[まえ]に、急[いそ]いで${act(c, 'te')}ほしいんだけど。`,
        `M:分[わ]かった。じゃ、それが終[お]わったら、${act(a, 'dict')}よ。`,
      ],
      items: [{
        prompt: '男[おとこ]の子[こ]は、まず何[なに]をしますか。',
        choices: [c, a, b, d].map((x) => `${act(x, 'masu')}。`),
        explanationDe: `急[いそ]いで = eilig. Zuerst also: ${act(c, 'dict')}.`,
      }],
    };
  }],
  ['medicine', (p) => {
    const [a, b, c] = p.some(['白[しろ]い薬[くすり]', '黄色[きいろ]い薬[くすり]', '赤[あか]い薬[くすり]', '青[あお]い薬[くすり]'], 3);
    const [question, answer, wrong1, wrong2] = p.one([
      ['夜[よる]寝[ね]る前[まえ]に', c, a, b],
      ['食事[しょくじ]の後[あと]で', a, b, c],
      ['熱[ねつ]が高[たか]いとき、', b, a, c],
    ]);
    return {
      situation: '病院[びょういん]で医者[いしゃ]と男[おとこ]の人[ひと]が話[はな]しています。',
      lines: [
        'F:薬[くすり]を三[みっ]つ出[だ]しておきますね。',
        `F:${a}は、朝[あさ]と晩[ばん]、食事[しょくじ]の後[あと]に飲[の]んでください。${b}は、熱[ねつ]が三十八度[さんじゅうはちど]以上[いじょう]になったときだけです。`,
        `M:${c}はいつ飲[の]みますか。`,
        'F:それは、寝[ね]る前[まえ]に一[ひと]つ飲[の]んでください。よく眠[ねむ]れますよ。',
      ],
      items: [{
        prompt: `${MAN}は${question}、どの薬[くすり]を飲[の]みますか。`.replace('、、', '、'),
        choices: [answer, wrong1, wrong2, `${wrong1}と${wrong2}`],
        explanationDe: `${a}: nach dem Essen. ${b}: nur bei hohem Fieber. ${c}: vor dem Schlafen.`,
      }],
    };
  }],
  ['stopped', (p) => {
    const place = p.one(['空港[くうこう]', '大学病院[だいがくびょういん]', '市役所[しやくしょ]', '展覧会[てんらんかい]の会場[かいじょう]']);
    const why = p.one(['事故[じこ]', '大雪[おおゆき]', '台風[たいふう]', '地震[じしん]']);
    const [first, second, rest] = p.one([
      ['地下鉄[ちかてつ]', 'バス', 'タクシー'],
      ['地下鉄[ちかてつ]', 'タクシー', 'バス'],
      ['バス', '地下鉄[ちかてつ]', 'タクシー'],
    ]);
    const station = p.one(['中央駅[ちゅうおうえき]', '北町[きたまち]', '市民[しみん]公園[こうえん]']);
    const time = p.one([1, 2, 3, 4, 5]);
    return {
      situation: '駅[えき]で女[おんな]の人[ひと]と駅員[えきいん]が話[はな]しています。',
      lines: [
        `F:すみません、${place}へ行[い]きたいんですが、電車[でんしゃ]が来[こ]ないんです。`,
        `M:${why}で止[と]まっているんです。いつ動[うご]くか、まだ分[わ]かりません。`,
        `F:困[こま]ったなあ。${spokenTime(time)}までに着[つ]きたいんです。${rest}で行[い]ったほうがいいですか。`,
        `M:${rest}だと、今日[きょう]は道[みち]が込[こ]んでいて間[ま]に合[あ]わないと思[おも]います。${first}で${station}まで行[い]って、そこから${second}に乗[の]るといいですよ。`,
        'F:じゃ、そうします。ありがとうございます。',
      ],
      items: [{
        prompt: `${WOMAN}はどうやって${place}へ行[い]きますか。`,
        choices: [
          `${first}と${second}で行[い]きます。`,
          `${rest}だけで行[い]きます。`,
          '電車[でんしゃ]が動[うご]くまで待[ま]ちます。',
          `${rest}と電車[でんしゃ]で行[い]きます。`,
        ],
        explanationDe: `Der Angestellte rät: erst ${first}, dann ${second}.`,
      }],
    };
  }],
  ['present', (p) => {
    const occasion = p.one(['結婚[けっこん]の', '誕生日[たんじょうび]の', '卒業[そつぎょう]の', '引[ひ]っ越[こ]しの']);
    const [a, b, c, d] = p.some([
      ['花[はな]', 'ほかの人[ひと]が持[も]って来[く]るそうですよ'],
      ['時計[とけい]', 'もういいのを持[も]っていると思[おも]います'],
      ['お菓子[かし]', '甘[あま]い物[もの]は食[た]べないと言[い]っていました'],
      ['お皿[さら]', '重[おも]くて、持[も]って帰[かえ]るのが大変[たいへん]ですよ'],
      ['本[ほん]', 'どんな本[ほん]が好[す]きか分[わ]かりませんね'],
      ['財布[さいふ]', '先月[せんげつ]新[あたら]しいのを買[か]ったと言[い]っていました'],
    ], 4);
    return {
      situation: F_AND_M,
      lines: [
        `F:中川[なかがわ]さんの${occasion}お祝[いわ]いですが、${a[0]}はどうでしょうか。`,
        `M:うーん、${a[1]}。`,
        `F:じゃ、${b[0]}は？`,
        `M:${b[1]}。${c[0]}はどうですか。`,
        'F:あ、それなら喜[よろこ]んでくれそうですね。そうしましょう。',
      ],
      items: [{
        prompt: '二人[ふたり]は何[なに]をあげることにしましたか。',
        choices: [c, a, b, d].map((x) => x[0]),
        explanationDe: `Zwei Vorschläge werden abgelehnt, es bleibt bei ${c[0]}.`,
      }],
    };
  }],
  ['deadline', (p) => {
    const day = p.one([1, 2, 3, 4]);
    const thing = p.one(['レポート', '作文[さくぶん]', '申込書[もうしこみしょ]', '宿題[しゅくだい]']);
    const why = p.one(['学校[がっこう]が休[やす]みな', '先生[せんせい]が出張[しゅっちょう]でいない', '事務所[じむしょ]が閉[し]まっている']);
    return {
      situation: '学校[がっこう]で女[おんな]の学生[がくせい]と男[おとこ]の学生[がくせい]が話[はな]しています。',
      lines: [
        `F:${thing}は、来週[らいしゅう]の${WEEKDAYS[day]}までに出[だ]せばいいんだよね。`,
        `M:はじめはそうだったけど、${WEEKDAYS[day]}は${why}ので、一日[いちにち]早[はや]くなったんだよ。`,
        'F:えっ、知[し]らなかった。急[いそ]がなきゃ。',
      ],
      items: [{
        prompt: `${thing}は何曜日[なんようび]までに出[だ]さなければなりませんか。`,
        choices: [WEEKDAYS[day - 1], WEEKDAYS[day], WEEKDAYS[day + 1], WEEKDAYS[(day + 3) % 7]],
        explanationDe: `一日[いちにち]早[はや]い = einen Tag früher als ${WEEKDAYS[day]}, also ${WEEKDAYS[day - 1]}.`,
      }],
    };
  }],
];

// ---------------------------------------------------------------- N4: one detail

const N4_POINTS: typeof N5_TASKS = [
  ['moving', (p) => {
    const [asked, real, x, y] = p.some([
      ['部屋[へや]が狭[せま]い', '部屋[へや]は広[ひろ]い', '部屋[へや]が狭[せま]くて'],
      ['夜[よる]うるさい', '夜[よる]はとても静[しず]かな', '夜[よる]うるさくて'],
      ['会社[かいしゃ]から遠[とお]い', '会社[かいしゃ]にはすぐ行[い]ける', '会社[かいしゃ]から遠[とお]くて'],
      ['冬[ふゆ]とても寒[さむ]い', '冬[ふゆ]も暖[あたた]かい', '冬[ふゆ]とても寒[さむ]くて'],
      ['近[ちか]くに店[みせ]がない', '近[ちか]くに店[みせ]は多[おお]い', '近[ちか]くに店[みせ]がなくて'],
    ], 4);
    return {
      situation: F_AND_M,
      lines: [
        `F:引[ひ]っ越[こ]しするそうですね。今[いま]のアパートは${asked[0]}んですか。`,
        `M:いいえ、${asked[1]}んですが、${real[2]}困[こま]っているんです。`,
        'F:ああ、それは大変[たいへん]ですね。いい所[ところ]が見[み]つかるといいですね。',
      ],
      items: [{
        prompt: `${MAN}はどうして引[ひ]っ越[こ]しますか。`,
        choices: [real, asked, x, y].map((r) => `${r[0]}からです。`),
        explanationDe: `困[こま]っている nennt den Grund: ${real[0]}.`,
      }],
    };
  }],
  ['discount', (p) => {
    const item = p.one(['シャツ', 'セーター', '手袋[てぶくろ]', '財布[さいふ]', 'ネクタイ']);
    const price = p.one([2000, 2500, 3000, 3600, 4000]);
    const off = p.one([300, 500, 800]);
    const n = p.one([1, 2]);
    const total = (price - off) * n;
    return {
      situation: AT_SHOP,
      lines: [
        `F:この${item}、${spokenYen(price)}ですか。`,
        `M:はい。でも、今日[きょう]はセールなので、どれでも${spokenYen(off)}安[やす]くなります。`,
        `F:本当[ほんとう]ですか。じゃ、${n === 1 ? '一[ひと]つ' : '姉[あね]の分[ぶん]も買[か]いたいので、二[ふた]つ'}ください。`,
      ],
      items: [{
        prompt: `${WOMAN}は全部[ぜんぶ]でいくら払[はら]いますか。`,
        choices: [total, price * n, total + off, n === 1 ? total * 2 : price - off, total - 200].map(printedYen),
        explanationDe: n === 1 ? `${price} − ${off} = ${total} Yen.` : `2 × (${price} − ${off}) = ${total} Yen.`,
      }],
    };
  }],
  ['who', (p) => {
    const [a, b, c, d] = p.some(['田中[たなか]さん', '木村[きむら]さん', '森[もり]さん', '山下[やました]さん', '佐藤[さとう]さん'], 4);
    const task = p.one([
      ['お客[きゃく]さんを空港[くうこう]に迎[むか]えに行[い]く', 'お客[きゃく]さんを迎[むか]えに行[い]きますか'],
      ['会議[かいぎ]の部屋[へや]を準備[じゅんび]する', '会議[かいぎ]の部屋[へや]を準備[じゅんび]しますか'],
      ['新[あたら]しい社員[しゃいん]を案内[あんない]する', '新[あたら]しい社員[しゃいん]を案内[あんない]しますか'],
    ]);
    const [ill, busy] = p.some(['熱[ねつ]を出[だ]して休[やす]んでいる', '急[きゅう]に出張[しゅっちょう]することになった', '電車[でんしゃ]が遅[おく]れて、まだ来[き]ていない'], 2);
    return {
      situation: '会社[かいしゃ]で女[おんな]の人[ひと]と男[おとこ]の人[ひと]が話[はな]しています。',
      lines: [
        `F:今日[きょう]、${task[0]}のは${a}でしたよね。`,
        `M:それが、${ill}んです。それで${b}に頼[たの]もうと思[おも]ったんですが、${busy}そうで。`,
        `F:じゃ、わたしから${c}に聞[き]いてみましょうか。`,
        `M:さっき聞[き]いたら、大丈夫[だいじょうぶ]だと言[い]ってくれました。`,
      ],
      items: [{
        prompt: `だれが${task[1]}。`,
        choices: [c, a, b, d],
        explanationDe: `${c} hat schon zugesagt: 大丈夫[だいじょうぶ]だと言[い]ってくれました.`,
      }],
    };
  }],
  ['express', (p) => {
    const slow = p.one([45, 50, 55, 70, 80]);
    const less = p.one([15, 20, 25]);
    const place = p.one(['空港[くうこう]', '大阪[おおさか]', '海[うみ]の近[ちか]くの駅[えき]', '横浜[よこはま]']);
    const fast = slow - less;
    return {
      situation: '駅[えき]で女[おんな]の人[ひと]と駅員[えきいん]が話[はな]しています。',
      lines: [
        `F:${place}までどのくらいかかりますか。`,
        `M:普通[ふつう]の電車[でんしゃ]だと${minutes(slow)}ですが、急行[きゅうこう]に乗[の]れば${minutes(less)}早[はや]く着[つ]きますよ。`,
        'F:じゃ、急行[きゅうこう]で行[い]きます。',
      ],
      items: [{
        prompt: `${WOMAN}は${place}までどのくらいかかりますか。`,
        choices: [fast, slow, less, fast + 10, slow + less].map(minutes),
        explanationDe: `${slow} − ${less} = ${fast} Minuten.`,
      }],
    };
  }],
  ['trip', (p) => {
    const place = p.one(['北海道[ほっかいどう]', '京都[きょうと]', '九州[きゅうしゅう]', '沖縄[おきなわ]']);
    const [best, a, b, d] = p.some([
      ['景色[けしき]', '景色[けしき]もきれいでした', '山[やま]の上[うえ]から見[み]た景色[けしき]'],
      ['食[た]べ物[もの]', '食[た]べ物[もの]もおいしかったです', '小[ちい]さい店[みせ]で食[た]べた魚[さかな]料理[りょうり]'],
      ['祭[まつ]り', '祭[まつ]りもにぎやかでした', '夜[よる]に見[み]た祭[まつ]り'],
      ['旅館[りょかん]', '旅館[りょかん]も親切[しんせつ]でした', '泊[と]まった古[ふる]い旅館[りょかん]'],
    ], 4);
    return {
      situation: F_AND_M,
      lines: [
        `F:${place}旅行[りょこう]はどうでしたか。`,
        `M:とても楽[たの]しかったです。${a[1]}し、${b[1]}。`,
        'F:何[なに]がいちばんよかったですか。',
        `M:そうですね、いちばん忘[わす]れられないのは、${best[2]}ですね。`,
      ],
      items: [{
        prompt: `${MAN}は何[なに]がいちばんよかったと言[い]っていますか。`,
        choices: [best, a, b, d].map((x) => x[0]),
        explanationDe: `Am unvergesslichsten war: ${best[2]}.`,
      }],
    };
  }],
  ['future', (p) => {
    const [plan, before, x, y] = p.some([
      ['国[くに]へ帰[かえ]る', '国[くに]へ帰[かえ]って先生[せんせい]になる'],
      ['大学院[だいがくいん]に進[すす]む', '大学院[だいがくいん]でもっと研究[けんきゅう]する'],
      ['日本[にほん]の会社[かいしゃ]で働[はたら]く', '日本[にほん]の会社[かいしゃ]に入[はい]る'],
      ['自分[じぶん]の店[みせ]を開[ひら]く', '自分[じぶん]の小[ちい]さい店[みせ]を開[ひら]く'],
    ], 4);
    const why = p.one(['先生[せんせい]に相談[そうだん]して', '両親[りょうしん]と話[はな]して', '先輩[せんぱい]の話[はなし]を聞[き]いて']);
    return {
      situation: F_AND_M,
      lines: [
        'F:大学[だいがく]を卒業[そつぎょう]したら、どうするんですか。',
        `M:はじめは${before[0]}つもりだったんですが、${why}、考[かんが]えが変[か]わりました。`,
        'F:そうなんですか。',
        `M:ええ、${plan[1]}ことに決[き]めました。`,
      ],
      items: [{
        prompt: `${MAN}は卒業[そつぎょう]したらどうしますか。`,
        choices: [plan, before, x, y].map((v) => `${v[0]}つもりです。`),
        explanationDe: `はじめは war der alte Plan. Entschieden hat er sich für: ${plan[1]}.`,
      }],
    };
  }],
  ['delay', (p) => {
    const planned = p.one([13, 14, 15, 16, 17, 18]);
    const late = p.one([0.5, 1, 1.5, 2]);
    const why = p.one(['雪[ゆき]', '強[つよ]い風[かぜ]', '台風[たいふう]']);
    const real = planned + late;
    const lateText = { 0.5: '三十分[さんじゅっぷん]', 1: '一時間[いちじかん]', 1.5: '一時間半[いちじかんはん]', 2: '二時間[にじかん]' }[late];
    return {
      situation: '空港[くうこう]で女[おんな]の人[ひと]と男[おとこ]の人[ひと]が話[はな]しています。',
      lines: [
        `F:お母[かあ]さんの飛行機[ひこうき]、${spokenTime(planned)}に着[つ]く予定[よてい]でしたね。`,
        `M:ええ、でも、${why}のために${lateText}遅[おく]れるそうです。`,
        'F:じゃ、それまで喫茶店[きっさてん]で待[ま]っていましょう。',
      ],
      items: [{
        prompt: '飛行機[ひこうき]は何時[なんじ]に着[つ]きますか。',
        choices: [real, planned, real + 0.5, planned - 0.5, real + 1].map(printedTime),
        explanationDe: `${printedTime(planned)} plus ${late === 0.5 ? 'eine halbe Stunde' : `${String(late).replace('.', ',')} Stunde${late === 1 ? '' : 'n'}`} = ${printedTime(real)}.`,
      }],
    };
  }],
  ['lost', (p) => {
    const [c1, c2] = p.some(['黒[くろ]い', '青[あお]い', '茶色[ちゃいろ]の', '赤[あか]い'], 2);
    const [i1, i2, i3] = p.some(['傘[かさ]', '本[ほん]', '財布[さいふ]', '眼鏡[めがね]', '手帳[てちょう]'], 3);
    const text = (c: string, a: string, b: string) => `${c}かばんで、${a}と${b}が入[はい]っています。`;
    return {
      situation: '駅[えき]で女[おんな]の人[ひと]と駅員[えきいん]が話[はな]しています。',
      lines: [
        'F:すみません、電車[でんしゃ]にかばんを忘[わす]れてしまったんですが。',
        'M:どんなかばんですか。',
        `F:${c1}かばんです。中[なか]に${i1}と${i2}が入[はい]っています。`,
        `M:${c1}のは二[ふた]つありますが、こちらですか。`,
        `F:いいえ、それは${i3}が入[はい]っていますね。あ、そちらです。`,
      ],
      items: [{
        prompt: `${WOMAN}のかばんはどれですか。`,
        choices: [text(c1, i1, i2), text(c1, i1, i3), text(c2, i1, i2), text(c2, i2, i3)],
        explanationDe: `Beschreibung der Frau: ${text(c1, i1, i2)}`,
      }],
    };
  }],
  ['often', (p) => {
    const hobby = p.one(['水泳[すいえい]', 'テニス', 'ピアノの練習[れんしゅう]', '料理[りょうり]教室[きょうしつ]']);
    const texts = ['', '週[しゅう]に一回[いっかい]', '週[しゅう]に二回[にかい]', '週[しゅう]に三回[さんかい]', '週[しゅう]に四回[よんかい]'];
    const [before, now, other] = p.some([1, 2, 3, 4], 3);
    const why = now < before ? '仕事[しごと]が忙[いそが]しくなった' : '仕事[しごと]が暇[ひま]になった';
    const rest = [1, 2, 3, 4].find((n) => ![before, now, other].includes(n))!;
    return {
      situation: F_AND_M,
      lines: [
        `F:今[いま]も${hobby}を続[つづ]けていますか。`,
        `M:ええ。去年[きょねん]は${texts[before]}でしたが、${why}ので、今[いま]は${texts[now]}です。`,
        `F:そうですか。わたしは${texts[other]}ぐらい、運動[うんどう]をしたいと思[おも]っているんです。`,
      ],
      items: [{
        prompt: `${MAN}は今[いま]、どのくらい${hobby}をしていますか。`,
        choices: [now, before, other, rest].map((n) => texts[n]),
        explanationDe: `去年[きょねん] = letztes Jahr. Jetzt: ${texts[now]}.`,
      }],
    };
  }],
];

const VERSIONS = 24;

export const generatedListening = (): ExamQuestion[] => [
  ...N5_TASKS.flatMap(([name, build]) => versions('N5', 'listenTask', name, VERSIONS, build)),
  ...N5_POINTS.flatMap(([name, build]) => versions('N5', 'listenPoint', name, VERSIONS, build)),
  ...N4_TASKS.flatMap(([name, build]) => versions('N4', 'listenTask', name, VERSIONS, build)),
  ...N4_POINTS.flatMap(([name, build]) => versions('N4', 'listenPoint', name, VERSIONS, build)),
];
