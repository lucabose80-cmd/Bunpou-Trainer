import { ExamQuestion } from './examTypes';
import { GeneratedText, PEOPLE, Pick, printedYen, spokenTime, versions, WEEKDAYS } from './generatorTools';

type Template = [name: string, count: number, build: (p: Pick) => GeneratedText | null];

const NAMES = ['リン', 'アン', 'マリア', 'トム', 'サラ', 'キム', 'ジョン', 'ミナ'];

// ---------------------------------------------------------------- N5: short texts

const N5_TEXTS: Template[] = [
  ['memo', 14, (p) => {
    const name = p.one(NAMES);
    const [food, x, y] = p.some(['カレー', 'スープ', '魚[さかな]の料理[りょうり]', '肉[にく]の料理[りょうり]', 'サンドイッチ'], 3);
    const buy = p.one(['牛乳[ぎゅうにゅう]', 'パン', '卵[たまご]', '果物[くだもの]', 'お茶[ちゃ]']);
    const why = p.one(['仕事[しごと]で', '病院[びょういん]へ行[い]きますから、', '友達[ともだち]に会[あ]いますから、']);
    const time = p.one([8, 8.5, 9, 9.5]);
    return {
      passage: `（メモ）\n${name}さんへ\n今日[きょう]は${why}遅[おそ]くなります。${spokenTime(time)}ごろ帰[かえ]ります。冷蔵庫[れいぞうこ]に${food}がありますから、晩[ばん]ごはんに食[た]べてください。それから、${buy}がもうありません。スーパーで買[か]ってきてください。お願[ねが]いします。\n母[はは]`,
      items: [{
        prompt: `${name}さんは今日[きょう]、何[なに]をしますか。`,
        choices: [
          `${buy}を買[か]って、${food}を食[た]べます。`,
          `${food}を作[つく]って、お母[かあ]さんを待[ま]ちます。`,
          `${buy}を買[か]って、${x}を作[つく]ります。`,
          `お母[かあ]さんとスーパーへ行[い]って、${y}を食[た]べます。`,
        ],
        explanationDe: `Zwei Bitten: ${food} essen und ${buy} kaufen. Die Mutter kommt erst spät.`,
      }],
    };
  }],
  ['mail', 14, (p) => {
    const [a, b] = p.some(NAMES, 2);
    const t = p.one([9, 10, 11, 13, 14]);
    const later = t + p.one([0.5, 1, 1.5]);
    const day = p.one(WEEKDAYS);
    const [place, old] = p.some(['駅[えき]の前[まえ]', '図書館[としょかん]の前[まえ]', '学校[がっこう]の前[まえ]', 'デパートの前[まえ]'], 2);
    const what = p.one(['買[か]い物[もの]', '映画[えいが]', 'テニス', '食事[しょくじ]']);
    const text = (time: number, where: string) => `${spokenTime(time)}に${where}で会[あ]います。`;
    return {
      passage: `（メール）\n${a}さん\n${day}の${what}ですが、${spokenTime(t)}はちょっと早[はや]いですから、${spokenTime(later)}に会[あ]いませんか。それから、${old}は人[ひと]が多[おお]いですから、${place}で会[あ]いましょう。\n${b}`,
      items: [{
        prompt: `${b}さんは、どうしたいですか。`,
        choices: [text(later, place), text(t, place), text(later, old), text(t, old)],
        explanationDe: `Uhrzeit und Ort sollen sich ändern: ${text(later, place)}`,
      }],
    };
  }],
  ['week', 14, (p) => {
    const [d1, d2, d3, d4] = p.some(WEEKDAYS.slice(0, 5), 4);
    const [a, b, c, d] = p.some(['ピアノを習[なら]います', 'プールで泳[およ]ぎます', 'レストランでアルバイトをします', '図書館[としょかん]で勉強[べんきょう]します', '母[はは]と買[か]い物[もの]に行[い]きます', '友達[ともだち]とテニスをします'], 4);
    const ask = p.one([0, 1, 2]);
    const days = [d1, d2, d3];
    const all = [a, b, c];
    return {
      passage: `わたしは日本語[にほんご]学校[がっこう]へ行[い]っています。学校[がっこう]のあとで、いろいろなことをします。${d1}は${a}。${d2}は${b}。${d3}は${c}。${d4}は何[なに]もしません。家[いえ]でゆっくり休[やす]みます。`,
      items: [{
        prompt: `「わたし」は${days[ask]}に何[なに]をしますか。`,
        choices: [all[ask], ...all.filter((_, i) => i !== ask), d].map((s) => `${s}。`),
        explanationDe: `Im Text steht: ${days[ask]}は${all[ask]}.`,
      }],
    };
  }],
  ['town', 14, (p) => {
    const [a, b, c, d] = p.some(['銀行[ぎんこう]', '郵便局[ゆうびんきょく]', '花屋[はなや]', '本屋[ほんや]', '喫茶店[きっさてん]', '病院[びょういん]', '小[ちい]さい公園[こうえん]'], 4);
    const [s1, s2, s3] = p.some(['右[みぎ]', '左[ひだり]', '前[まえ]', '後[うし]ろ'], 3);
    const sides: [string, string][] = [[s1, a], [s2, b], [s3, c]];
    const ask = p.one([0, 1, 2]);
    return {
      passage: `わたしは駅[えき]の近[ちか]くのアパートに住[す]んでいます。アパートの${s1}に${a}があります。${s2}には${b}があります。${s3}は${c}です。スーパーはちょっと遠[とお]いですから、自転車[じてんしゃ]で行[い]きます。とても便利[べんり]な所[ところ]です。`,
      items: [{
        prompt: `アパートの${sides[ask][0]}に何[なに]がありますか。`,
        choices: [sides[ask][1], ...sides.filter((_, i) => i !== ask).map((x) => x[1]), 'スーパー', d],
        explanationDe: `${sides[ask][0]}: ${sides[ask][1]}.`,
      }],
    };
  }],
  ['compare', 14, (p) => {
    const [a, b, c, d] = p.some(['山田[やまだ]さん', '田中[たなか]さん', 'リンさん', 'アンさん', 'トムさん', '森[もり]さん'], 4);
    const [word, question] = p.one([
      ['背[せ]が高[たか]い', 'いちばん背[せ]が高[たか]い人[ひと]はだれですか。'],
      ['若[わか]い', 'いちばん若[わか]い人[ひと]はだれですか。'],
      ['足[あし]が速[はや]い', 'いちばん足[あし]が速[はや]い人[ひと]はだれですか。'],
      ['日本語[にほんご]が上手[じょうず]', 'いちばん日本語[にほんご]が上手[じょうず]な人[ひと]はだれですか。'],
    ]);
    // a > b > c and a > d
    const facts = p.some([`${a}は${b}より${word}です。`, `${c}は${b}ほど${word.replace(/い$/, 'くない').replace(/手\[じょうず\]$/, '手[じょうず]じゃない')}です。`, `${d}より${a}のほうが${word}です。`], 3);
    return {
      passage: `わたしのクラスに${a}と${b}と${c}と${d}がいます。${facts.join('')}四人[よにん]はとてもいい友達[ともだち]です。`,
      items: [{
        prompt: question,
        choices: [a, b, c, d],
        explanationDe: `${a} liegt vor ${b} und ${d}, und ${c} kommt nach ${b}.`,
      }],
    };
  }],
];

// ---------------------------------------------------------------- N4: short texts

const N4_TEXTS: Template[] = [
  ['shop', 12, (p) => {
    const shop = p.one(['さくら図書館[としょかん]', 'レストラン「みどり」', '中町[なかまち]プール', '北町[きたまち]スポーツセンター']);
    const from = p.one([1, 3, 5, 8, 10]);
    const days = p.one([3, 4, 6]);
    const month = p.one([2, 3, 5, 6, 9, 10, 11]);
    const open = p.one([9, 10, 11]);
    const earlier = p.one([true, false]);
    const now = earlier ? open - 1 : open + 1;
    const date = (d: number) => `${month}月[がつ]${d}日[${DAY_READINGS[d]}]`;
    return {
      passage: `（お知[し]らせ）\nいつもご利用[りよう]ありがとうございます。${shop}は、工事[こうじ]のため${date(from)}から${date(from + days)}までお休[やす]みします。${date(from + days + 1)}からは、開[あ]く時間[じかん]が今[いま]までより一時間[いちじかん]${earlier ? '早[はや]く' : '遅[おそ]く'}なります。今[いま]までは${spokenTime(open)}でしたので、お間違[まちが]えのないようにお願[ねが]いいたします。`,
      items: [{
        prompt: `工事[こうじ]が終[お]わったあと、${shop}はどうなりますか。`,
        choices: [
          `${date(from + days + 1)}から、${spokenTime(now)}に開[あ]きます。`,
          `${date(from + days + 1)}から、${spokenTime(open)}に開[あ]きます。`,
          `${date(from + days)}から、${spokenTime(now)}に開[あ]きます。`,
          `${date(from)}から、${spokenTime(open)}に開[あ]きます。`,
        ],
        explanationDe: `Eine Stunde ${earlier ? 'früher' : 'später'} als ${spokenTime(open)}, und zwar erst nach dem letzten Ruhetag.`,
      }],
    };
  }],
  ['teacher', 12, (p) => {
    const name = p.one(NAMES);
    const teacher = p.one(['山本[やまもと]', '中川[なかがわ]', '小林[こばやし]']);
    const why = p.one([
      '昨日[きのう]の夜[よる]から熱[ねつ]があって、まだ下[さ]がりません',
      '急[きゅう]に国[くに]から両親[りょうしん]が来[く]ることになりました',
      '階段[かいだん]で転[ころ]んで、足[あし]にけがをしてしまいました',
    ]);
    const [ask, x, y, z] = p.some([
      ['レポートは来週[らいしゅう]の月曜日[げつようび]に出[だ]してもよろしいでしょうか', 'レポートを出[だ]す日[ひ]を遅[おそ]くしてもらうこと'],
      ['授業[じゅぎょう]で配[くば]るプリントを、メールで送[おく]っていただけないでしょうか', 'プリントを送[おく]ってもらうこと'],
      ['試験[しけん]を別[べつ]の日[ひ]に受[う]けさせていただけないでしょうか', '試験[しけん]の日[ひ]を変[か]えてもらうこと'],
      ['来週[らいしゅう]、発表[はっぴょう]のことで相談[そうだん]に伺[うかが]ってもよろしいでしょうか', '発表[はっぴょう]について話[はなし]を聞[き]いてもらうこと'],
    ], 4);
    return {
      passage: `（メール）\n${teacher}先生[せんせい]\n${name}です。${why}。それで、申[もう]し訳[わけ]ありませんが、明日[あした]の授業[じゅぎょう]を休[やす]ませていただきます。宿題[しゅくだい]のことは、クラスの友達[ともだち]に聞[き]いておきます。それから、一[ひと]つお願[ねが]いがあります。${ask[0]}。どうぞよろしくお願[ねが]いいたします。`,
      items: [{
        prompt: `${name}さんが先生[せんせい]に頼[たの]んでいることは何[なん]ですか。`,
        choices: [ask[1], x[1], y[1], z[1]].map((s) => `${s}です。`),
        explanationDe: `Die Bitte steht nach 一[ひと]つお願[ねが]いがあります. Fehlen und Hausaufgaben sind nur Mitteilungen.`,
      }],
    };
  }],
  ['habit', 12, (p) => {
    const [h, x, y, z] = p.some([
      ['一[ひと]つ前[まえ]の駅[えき]で電車[でんしゃ]を降[お]りて、会社[かいしゃ]まで歩[ある]く', '運動[うんどう]する時間[じかん]がなくて、太[ふと]ってしまった', '運動[うんどう]が足[た]りなくて、太[ふと]ったから', '町[まち]の小[ちい]さい店[みせ]や花[はな]に気[き]がつくようになりました'],
      ['昼[ひる]ごはんのお弁当[べんとう]を自分[じぶん]で作[つく]る', '外[そと]で食[た]べるとお金[かね]がかかりすぎる', '外[そと]で食[た]べると高[たか]いから', '料理[りょうり]をするのが楽[たの]しくなりました'],
      ['夜[よる]十時[じゅうじ]より後[あと]は携帯電話[けいたいでんわ]を見[み]ない', '遅[おそ]くまで画面[がめん]を見[み]ていて、よく眠[ねむ]れなかった', 'よく眠[ねむ]れなかったから', '本[ほん]をたくさん読[よ]むようになりました'],
      ['毎朝[まいあさ]六時[ろくじ]に起[お]きて、日本語[にほんご]を勉強[べんきょう]する', '夜[よる]は疲[つか]れて、勉強[べんきょう]が続[つづ]かなかった', '夜[よる]は疲[つか]れて、勉強[べんきょう]できなかったから', '朝[あさ]ごはんがおいしいと思[おも]うようになりました'],
      ['毎日[まいにち]寝[ね]る前[まえ]に短[みじか]い日記[にっき]を書[か]く', '漢字[かんじ]をすぐ忘[わす]れてしまった', '漢字[かんじ]をなかなか覚[おぼ]えられなかったから', '一日[いちにち]のいいことを思[おも]い出[だ]せるようになりました'],
    ], 4);
    const since = p.one(['半年前[はんとしまえ]', '去年[きょねん]の春[はる]', '先月[せんげつ]', '三[さん]か月前[げつまえ]']);
    return {
      passage: `わたしは${since}から、${h[0]}ことにしています。${h[1]}からです。はじめは大変[たいへん]で、何度[なんど]もやめようと思[おも]いました。でも、続[つづ]けているうちに、${h[3]}。これは始[はじ]める前[まえ]には考[かんが]えていなかったことです。これからも無理[むり]をしないで続[つづ]けたいと思[おも]います。`,
      items: [{
        prompt: '「わたし」がこれを始[はじ]めたのは、どうしてですか。',
        choices: [h, x, y, z].map((v) => `${v[2]}です。`),
        explanationDe: `Der Grund steht im zweiten Satz: ${h[1]}からです. Der Rest kam erst später dazu.`,
      }],
    };
  }],
  ['found', 12, (p) => {
    const item = p.one(['黒[くろ]い手袋[てぶくろ]', '赤[あか]い傘[かさ]', '銀色[ぎんいろ]の時計[とけい]', '青[あお]い手帳[てちょう]', '茶色[ちゃいろ]の財布[さいふ]']);
    const [found, x] = p.some(['二階[にかい]の教室[きょうしつ]', '食堂[しょくどう]', '体育館[たいいくかん]', '入[い]り口[ぐち]の近[ちか]く'], 2);
    const office = p.one(['一階[いっかい]の事務所[じむしょ]', '図書室[としょしつ]', '受付[うけつけ]']);
    const limit = p.one(['今月[こんげつ]の終[お]わり', '来週[らいしゅう]の金曜日[きんようび]', '今週[こんしゅう]の土曜日[どようび]']);
    const bring = p.one(['学生証[がくせいしょう]', '名前[なまえ]が分[わ]かる物[もの]']);
    const text = (where: string, what: string) => `${what}を持[も]って、${where}へ行[い]きます。`;
    return {
      passage: `（学校[がっこう]のお知[し]らせ）\n昨日[きのう]、${found}で${item}が見[み]つかりました。今[いま]、${office}で預[あず]かっています。自分[じぶん]の物[もの]だと思[おも]う人[ひと]は、${bring}を持[も]って、${limit}までに取[と]りに来[き]てください。その日[ひ]を過[す]ぎると、警察[けいさつ]に届[とど]けます。`,
      items: [{
        prompt: `${item}をなくした人[ひと]は、どうしますか。`,
        choices: [
          text(office, bring),
          text(found, bring),
          text('警察[けいさつ]', bring),
          text(x, item),
        ],
        explanationDe: `Gefunden wurde es hier: ${found}. Abholen muss man es dort: ${office}.`,
      }],
    };
  }],
  ['invite', 12, (p) => {
    const [a, b] = p.some(['木村[きむら]', '小林[こばやし]', '中川[なかがわ]', '森[もり]'], 2);
    const [x, y, z] = p.some(['飲[の]み物[もの]', '果物[くだもの]', 'お菓子[かし]', '肉[にく]と野菜[やさい]'], 3);
    const until = p.one(['水曜日[すいようび]', '木曜日[もくようび]', '金曜日[きんようび]']);
    const place = p.one(['川[かわ]の近[ちか]くの公園[こうえん]', 'わたしの家[いえ]の庭[にわ]', '海[うみ]の近[ちか]くの広場[ひろば]']);
    return {
      passage: `（メール）\n${a}さん\n日曜日[にちようび]に${place}でバーベキューをします。${a}さんもいらっしゃいませんか。${x}はわたしが用意[ようい]します。${y}は妹[いもうと]が買[か]って来[き]ます。${a}さんには${z}をお願[ねが]いしたいのですが、いかがですか。来[こ]られるかどうか、${until}までに電話[でんわ]で教[おし]えてください。\n${b}`,
      items: [{
        prompt: `${a}さんは、パーティーに行[い]く場合[ばあい]、何[なに]をしますか。`,
        choices: [
          `${b}さんに電話[でんわ]して、${z}を持[も]って行[い]きます。`,
          `${b}さんにメールを出[だ]して、${x}を持[も]って行[い]きます。`,
          `${b}さんに電話[でんわ]して、${y}を買[か]います。`,
          `${b}さんの妹[いもうと]に電話[でんわ]して、${x}を頼[たの]みます。`,
        ],
        explanationDe: `Zusage per Telefon, und mitbringen soll die Person: ${z}.`,
      }],
    };
  }],
];

// ---------------------------------------------------------------- N5: notices

const N5_NOTICES: Template[] = [
  ['open', 14, (p) => {
    const names = p.some(['花屋[はなや]', '本屋[ほんや]', '喫茶店[きっさてん]', 'スーパー', '薬屋[くすりや]', 'パン屋[や]'], 4);
    const day = p.one([0, 1, 2, 3, 4, 5, 6]);
    const time = p.one([19, 20]);
    const shift = p.one([1, 2, 3]);
    // Only the first shop is open that day at that time.
    const shops: [string, number, number, number][] = [
      [names[0], 10, time + 1, (day + shift) % 7],
      [names[1], 9, time + 1, day],
      [names[2], 8, time - 1, (day + shift + 1) % 7],
      [names[3], 11, time - 2, (day + shift + 2) % 7],
    ];
    return {
      notice: {
        title: 'みなみ町[まち]の店[みせ]',
        rows: p.some(shops, 4).map(([name, from, to, closed]) => [name, `${from}:00〜${to}:00　休[やす]み：${WEEKDAYS[closed]}`]),
      },
      items: [{
        prompt: `今日[きょう]は${WEEKDAYS[day]}です。今[いま]、${time - 12 === 7 ? '午後[ごご]七時半[しちじはん]' : '午後[ごご]八時半[はちじはん]'}です。どの店[みせ]に行[い]くことができますか。`,
        choices: names,
        explanationDe: `Offen haben muss der Laden nach ${time}:30 Uhr, und ${WEEKDAYS[day]} darf nicht der Ruhetag sein.`,
      }],
    };
  }],
  ['ticket', 14, (p) => {
    const adult = p.one([500, 600, 800, 1000]);
    const child = adult / 2 - p.one([0, 50, 100]);
    const place = p.one(['みどり動物園[どうぶつえん]', 'さくら美術館[びじゅつかん]', 'うみの水族館[すいぞくかん]', 'ほし博物館[はくぶつかん]']);
    const [n, m] = p.one([[2, 1], [2, 2], [1, 2], [1, 3], [2, 3]]);
    const off = p.one([100, 200]);
    const day = p.one(WEEKDAYS.slice(0, 5));
    const onDay = p.one([true, false]);
    const price = onDay ? adult - off : adult;
    const total = n * price + m * child;
    return {
      notice: {
        title: place,
        rows: [
          ['大人[おとな]', printedYen(adult)],
          ['子[こ]ども（6〜12歳[さい]）', printedYen(child)],
          ['5歳[さい]まで', '0円[えん]'],
        ],
        notes: [`${day}は、大人[おとな]は${printedYen(off)}安[やす]いです。`],
      },
      items: [{
        prompt: `大人[おとな]${PEOPLE[n]}と八歳[はっさい]の子[こ]ども${PEOPLE[m]}が、${onDay ? day : '日曜日[にちようび]'}に行[い]きます。全部[ぜんぶ]でいくらですか。`,
        choices: [total, n * (onDay ? adult : adult - off) + m * child, (n + m) * price, n * price, total + 100].map(printedYen),
        explanationDe: `${n} × ${price} + ${m} × ${child} = ${total} Yen${onDay ? ', weil Erwachsene an diesem Tag weniger zahlen' : ''}.`,
      }],
    };
  }],
  ['class', 14, (p) => {
    const [want, other] = p.some([['会話[かいわ]', '話[はな]す練習[れんしゅう]'], ['漢字[かんじ]', '漢字[かんじ]の勉強[べんきょう]'], ['作文[さくぶん]', '書[か]く練習[れんしゅう]']], 2);
    const [d1, d2, d3] = p.some(WEEKDAYS.slice(0, 5), 3);
    const price = p.one([4000, 5000, 6000]);
    // Wrong subject, too early, too expensive.
    const rows = p.some<[string, string, number]>([
      [want[0], `${d1} 18:30〜20:00`, price],
      [other[0], `${d2} 18:30〜20:00`, price - 1000],
      [want[0], `${d3} 13:00〜14:30`, price - 1000],
      [want[0], `${d2} 19:00〜20:30`, price + 2000],
    ], 4);
    const letters = ['A', 'B', 'C', 'D'];
    const right = rows.findIndex((r) => r[0] === want[0] && r[2] === price && r[1].includes('18:30'));
    return {
      notice: {
        title: '日本語[にほんご]のクラス（一[いっ]か月[げつ]）',
        rows: rows.map(([subject, when, cost], i) => [`${letters[i]} ${subject}`, `${when}　${printedYen(cost)}`]),
      },
      items: [{
        prompt: `${p.one(NAMES)}さんは${want[1]}がしたいです。仕事[しごと]は午後[ごご]六時[ろくじ]に終[お]わります。お金[かね]は${printedYen(price)}までです。どのクラスがいいですか。`,
        choices: [letters[right], ...letters.filter((_, i) => i !== right)],
        explanationDe: `${want[0]}, nach 18 Uhr und höchstens ${printedYen(price)}: Das passt nur bei ${letters[right]}.`,
      }],
    };
  }],
  ['bus', 14, (p) => {
    const place = p.one(['空港[くうこう]', '大学[だいがく]', '海[うみ]', '病院[びょういん]', '動物園[どうぶつえん]']);
    const start = p.one([8, 9, 10, 13, 14]);
    const ride = p.one([30, 40, 50]);
    const step = p.one([20, 30, 40]);
    const clock = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
    const buses = [0, 1, 2, 3].map((i) => start * 60 + 10 + i * step);
    const best = p.one([1, 2]);
    const until = buses[best] + ride + 10;
    return {
      notice: {
        title: `バスの時間[じかん]（駅[えき]から${place}まで）`,
        rows: [['駅[えき]', place], ...buses.map((b): [string, string] => [clock(b), clock(b + ride)])],
      },
      items: [{
        prompt: `${clock(until)}までに${place}に着[つ]きたいです。でも、駅[えき]にはあまり早[はや]く行[い]きたくないです。何時[なんじ]のバスに乗[の]りますか。`,
        choices: [buses[best], ...buses.filter((_, i) => i !== best)].map(clock),
        explanationDe: `Der letzte Bus, der vor ${clock(until)} ankommt, fährt um ${clock(buses[best])}.`,
      }],
    };
  }],
  ['menu', 14, (p) => {
    const [meat, fish] = [p.one(['肉[にく]の料理[りょうり]', 'とり肉[にく]のカレー']), p.one(['魚[さかな]の料理[りょうり]', '魚[さかな]のスープ'])];
    const budget = p.one([800, 900, 1000]);
    const hates = p.one([true, false]);
    const [no, yes] = hates ? [meat, fish] : [fish, meat];
    const word = hates ? '肉[にく]' : '魚[さかな]';
    // Wrong food, too expensive, without coffee.
    const rows = p.some<[string, boolean, number]>([[yes, true, budget - 50], [no, true, budget - 100], [yes, true, budget + 150], [yes, false, budget - 200]], 4);
    const letters = ['A', 'B', 'C', 'D'];
    const right = rows.findIndex((r) => r[0] === yes && r[1] && r[2] === budget - 50);
    return {
      notice: {
        title: 'レストランさくら　昼[ひる]ごはん',
        rows: rows.map(([dish, coffee, cost], i) => [`${letters[i]}`, `${dish}とごはん${coffee ? 'とコーヒー' : ''}　${printedYen(cost)}`]),
      },
      items: [{
        prompt: `${p.one(NAMES)}さんは${word}を食[た]べません。食事[しょくじ]のあとでコーヒーを飲[の]みたいです。お金[かね]は${printedYen(budget)}あります。どれにしますか。`,
        choices: [letters[right], ...letters.filter((_, i) => i !== right)],
        explanationDe: `Ohne ${word}, mit Kaffee und höchstens ${printedYen(budget)}: ${letters[right]}.`,
      }],
    };
  }],
];

const DAY_READINGS = ['', 'ついたち', 'ふつか', 'みっか', 'よっか', 'いつか', 'むいか', 'なのか', 'ようか', 'ここのか', 'とおか', 'じゅういちにち', 'じゅうににち', 'じゅうさんにち', 'じゅうよっか', 'じゅうごにち', 'じゅうろくにち', 'じゅうしちにち', 'じゅうはちにち', 'じゅうくにち', 'はつか'];

// ---------------------------------------------------------------- N4: notices with two questions

const N4_NOTICES: Template[] = [
  ['jobs', 12, (p) => {
    const letters = ['①', '②', '③', '④'];
    const name = p.one(NAMES);
    const pay = p.one([1100, 1150, 1200]);
    const [shopA, shopB, shopC, shopD] = p.some(['レストラン', '本屋[ほんや]', 'スーパー', '喫茶店[きっさてん]', 'ホテル', 'パン屋[や]'], 4);
    // Right one; on weekdays at noon; needs experience; pays too little.
    const jobs = p.some<[string, string, number, string, string]>([
      ['ok', shopA, pay, '土[ど]・日[にち] 10:00〜15:00', '経験[けいけん]がなくても大丈夫[だいじょうぶ]'],
      ['day', shopB, pay + 100, '月[げつ]〜金[きん] 11:00〜14:00', '経験[けいけん]がなくても大丈夫[だいじょうぶ]'],
      ['exp', shopC, pay + 50, '土[ど]・日[にち] 12:00〜17:00', '経験[けいけん]が必要[ひつよう]'],
      ['pay', shopD, pay - 100, '土[ど]・日[にち] 9:00〜14:00', '経験[けいけん]がなくても大丈夫[だいじょうぶ]'],
    ], 4);
    const right = jobs.findIndex((j) => j[0] === 'ok');
    const until = p.one([10, 15, 20]);
    const dates = `${p.one([4, 7, 10])}月[がつ]${until}日[${DAY_READINGS[until]}]`;
    return {
      notice: {
        title: 'アルバイトを探[さが]している方[かた]へ',
        rows: jobs.map(([, shop, money, when, exp], i) => [`${letters[i]} ${shop}`, `1時間[じかん]${printedYen(money)}　${when}　${exp}`]),
        notes: [`${dates}までに、電話[でんわ]で申[もう]し込[こ]んでください。`, '面接[めんせつ]のときに、履歴書[りれきしょ]を持[も]って来[き]てください。'],
      },
      items: [
        {
          prompt: `${name}さんは大学生[だいがくせい]で、平日[へいじつ]は授業[じゅぎょう]があります。働[はたら]いたことはまだありません。1時間[じかん]${printedYen(pay)}以上[いじょう]もらいたいです。どれがいいですか。`,
          choices: [letters[right], ...letters.filter((_, i) => i !== right)],
          explanationDe: `Am Wochenende, ohne Erfahrung und mindestens ${printedYen(pay)}: nur ${letters[right]}.`,
        },
        {
          prompt: '働[はたら]きたい人[ひと]は、はじめに何[なに]をしなければなりませんか。',
          choices: ['電話[でんわ]をかけます。', '履歴書[りれきしょ]を送[おく]ります。', '店[みせ]へ面接[めんせつ]に行[い]きます。', 'メールで申[もう]し込[こ]みます。'],
          explanationDe: 'Zuerst telefonisch anmelden; der Lebenslauf kommt erst zum Gespräch mit.',
        },
      ],
    };
  }],
  ['tour', 12, (p) => {
    const letters = ['A', 'B', 'C', 'D'];
    const budget = p.one([6000, 7000, 8000]);
    const [p1, p2, p3, p4] = p.some(['山[やま]の温泉[おんせん]', '海[うみ]と水族館[すいぞくかん]', '古[ふる]いお寺[てら]', '大[おお]きい美術館[びじゅつかん]', '桜[さくら]の公園[こうえん]'], 4);
    const latest = p.one([18, 19]);
    // Right one; too expensive; no lunch; back too late.
    const tours = p.some<[string, string, number, boolean, number]>([
      ['ok', p1, budget - 500, true, latest],
      ['money', p2, budget + 1500, true, latest - 1],
      ['lunch', p3, budget - 1500, false, latest - 1],
      ['late', p4, budget - 1000, true, latest + 2],
    ], 4);
    const right = tours.findIndex((t) => t[0] === 'ok');
    const free = p.one([3, 5, 7]);
    const [cost, early] = [p.one([30, 50]), p.one([true, false])];
    const price = p.one(tours)[2];
    const letter = letters[tours.findIndex((t) => t[2] === price)];
    const back = early ? price : price - (price * cost) / 100;
    return {
      notice: {
        title: '日帰[ひがえ]りバス旅行[りょこう]',
        rows: tours.map(([, where, money, lunch, home], i) => [`${letters[i]} ${where}`, `8:00〜${home}:00　${printedYen(money)}　昼[ひる]ごはん${lunch ? '付[つ]き' : 'なし'}`]),
        notes: [`${free}日前[${{ 3: 'みっか', 5: 'いつか', 7: 'なのか' }[free]}まえ]までにキャンセルした場合[ばあい]は、お金[かね]を全部[ぜんぶ]返[かえ]します。`, `その後[あと]は、料金[りょうきん]の${cost}パーセントをいただきます。`],
      },
      items: [
        {
          prompt: `${p.one(NAMES)}さんは${printedYen(budget)}以内[いない]で、昼[ひる]ごはんが付[つ]いている旅行[りょこう]に行[い]きたいです。夜[よる]${spokenTime(latest)}までに帰[かえ]らなければなりません。どれを選[えら]びますか。`,
          choices: [letters[right], ...letters.filter((_, i) => i !== right)],
          explanationDe: `Höchstens ${printedYen(budget)}, mit Mittagessen und bis ${latest} Uhr zurück: ${letters[right]}.`,
        },
        {
          prompt: `${letter}の旅行[りょこう]を申[もう]し込[こ]みましたが、旅行[りょこう]の${early ? '十日前[とおかまえ]' : '前[まえ]の日[ひ]'}にキャンセルしました。いくら返[かえ]してもらえますか。`,
          choices: [back, early ? price - (price * cost) / 100 : price, (price * cost) / 100 + (cost === 50 ? 500 : 0), 0].map(printedYen),
          explanationDe: early ? 'Zehn Tage vorher ist rechtzeitig: Alles kommt zurück.' : `Einen Tag vorher werden ${cost} % einbehalten.`,
        },
      ],
    };
  }],
  ['pool', 12, (p) => {
    const once = p.one([500, 600, 700]);
    const [student, member] = [once - 200, p.one([3500, 4000, 4500])];
    const visits = p.one([10, 12, 15]);
    const closed = p.one([0, 1, 2, 3]);
    const place = p.one(['市民[しみん]プール', 'みどりスポーツセンター', '中町[なかまち]体育館[たいいくかん]']);
    const n = p.one([2, 3]);
    const total = once + n * student;
    return {
      notice: {
        title: `${place}　ご利用[りよう]案内[あんない]`,
        rows: [
          ['時間[じかん]', '平日[へいじつ] 10:00〜21:00　土[ど]・日[にち] 9:00〜18:00'],
          ['休[やす]み', `${WEEKDAYS[closed]}（祝日[しゅくじつ]の場合[ばあい]は次[つぎ]の日[ひ]）`],
          ['一回[いっかい]', `大人[おとな] ${printedYen(once)}　学生[がくせい] ${printedYen(student)}`],
          ['会員[かいいん]（一[いっ]か月[げつ]）', `${printedYen(member)}　何回[なんかい]でも使[つか]えます`],
        ],
        notes: ['学生[がくせい]の方[かた]は、受付[うけつけ]で学生証[がくせいしょう]を見[み]せてください。', '閉[し]まる一時間前[いちじかんまえ]までに入[はい]ってください。'],
      },
      items: [
        {
          prompt: `働[はたら]いているお父[とう]さんが、高校生[こうこうせい]の子[こ]ども${PEOPLE[n]}と一回[いっかい]行[い]きます。子[こ]どもは学生証[がくせいしょう]を持[も]っています。全部[ぜんぶ]でいくらですか。`,
          choices: [total, (n + 1) * once, (n + 1) * student, member, total + 200].map(printedYen),
          explanationDe: `${once} + ${n} × ${student} = ${total} Yen.`,
        },
        {
          prompt: `会員[かいいん]について、正[ただ]しいのはどれですか。`,
          choices: [
            `大人[おとな]が一[いっ]か月[げつ]に${visits}回[かい]行[い]くなら、会員[かいいん]になったほうが安[やす]いです。`,
            '会員[かいいん]は、休[やす]みの日[ひ]にも使[つか]えます。',
            '会員[かいいん]は、一回[いっかい]行[い]くたびにお金[かね]を払[はら]います。',
            '会員[かいいん]になれるのは、学生[がくせい]だけです。',
          ],
          explanationDe: `${visits} × ${once} = ${visits * once} Yen, die Mitgliedschaft kostet ${member}.`,
        },
      ],
    };
  }],
  ['library', 12, (p) => {
    const books = p.one([5, 6, 8]);
    const weeks = p.one([2, 3]);
    const media = p.one([2, 3]);
    const late = p.one([true, false]);
    const [a, b] = [p.one([1, 2, 3]), media + 1];
    const name = p.one(NAMES);
    return {
      notice: {
        title: '大学[だいがく]図書館[としょかん]の使[つか]い方[かた]',
        rows: [
          ['本[ほん]', `${books}冊[さつ]まで　${weeks}週間[しゅうかん]`],
          ['雑誌[ざっし]', '借[か]りられません（コピーはできます）'],
          ['CD・DVD', `${media}枚[まい]まで　一週間[いっしゅうかん]`],
          ['辞書[じしょ]', '図書館[としょかん]の中[なか]で使[つか]ってください'],
        ],
        notes: [
          '返[かえ]す日[ひ]に遅[おく]れると、一週間[いっしゅうかん]本[ほん]を借[か]りられません。',
          '続[つづ]けて借[か]りたい場合[ばあい]は、返[かえ]す日[ひ]までに受付[うけつけ]に言[い]ってください。一回[いっかい]だけ延[の]ばせます。',
        ],
      },
      items: [
        {
          prompt: `${name}さんは今日[きょう]、次[つぎ]の物[もの]を借[か]りて帰[かえ]りたいです。借[か]りられるのはどれですか。`,
          choices: [
            `本[ほん]${books - 1}冊[さつ]とCD${media}枚[まい]`,
            `本[ほん]${a}冊[さつ]とDVD${b}枚[まい]`,
            `本[ほん]${a}冊[さつ]と雑誌[ざっし]1冊[さつ]`,
            `本[ほん]${books - 1}冊[さつ]と辞書[じしょ]1冊[さつ]`,
          ],
          explanationDe: `Zeitschriften und Wörterbücher bleiben dort, und mehr als ${media} CDs oder DVDs gehen nicht.`,
        },
        late
          ? {
              prompt: '本[ほん]を返[かえ]すのが遅[おく]れたら、どうなりますか。',
              choices: ['一週間[いっしゅうかん]、本[ほん]が借[か]りられなくなります。', 'お金[かね]を払[はら]わなければなりません。', '図書館[としょかん]に入[はい]れなくなります。', `${weeks}週間[しゅうかん]、DVDが借[か]りられなくなります。`],
              explanationDe: 'Wer zu spät zurückgibt, darf eine Woche keine Bücher leihen.',
            }
          : {
              prompt: '本[ほん]をもっと長[なが]く借[か]りたいとき、どうしますか。',
              choices: ['返[かえ]す日[ひ]までに、受付[うけつけ]の人[ひと]に話[はな]します。', '返[かえ]す日[ひ]の次[つぎ]の日[ひ]に、もう一度[いちど]借[か]ります。', '図書館[としょかん]に電話[でんわ]をかけて、何回[なんかい]でも延[の]ばします。', '一週間[いっしゅうかん]待[ま]ってから、受付[うけつけ]に行[い]きます。'],
              explanationDe: 'Verlängern geht einmal, und zwar vor dem Rückgabetag am Schalter.',
            },
      ],
    };
  }],
];

export const generatedTexts = (): ExamQuestion[] => [
  ...N5_TEXTS.flatMap(([name, count, build]) => versions('N5', 'shortText', name, count, build)),
  ...N4_TEXTS.flatMap(([name, count, build]) => versions('N4', 'shortText', name, count, build)),
  ...N5_NOTICES.flatMap(([name, count, build]) => versions('N5', 'infoSearch', name, count, build)),
  ...N4_NOTICES.flatMap(([name, count, build]) => versions('N4', 'infoSearch', name, count, build)),
];
