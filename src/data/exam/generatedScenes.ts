import { does, N4_ACTIVITIES, N5_ACTIVITIES } from './activities';
import { Build, ExamTemplate, filler, GeneratedText, minutes, NEXT_DAYS, PAST_DAYS, PERSONS, Pick, printedYen, spokenTime, templates, THINGS, WEEKDAYS } from './generatorTools';

/** Endless short listening questions: what do you say, and which answer fits? */

const heard = (topic: string, choices: string[], explanationDe: string, prompt: string, rest: Partial<GeneratedText>): GeneratedText => ({
  ...rest,
  topics: [topic],
  choicesHidden: true,
  items: [{ prompt, choices, explanationDe }],
});

/** The narrator describes a scene, then one of three sentences fits. */
const say = (topic: string, scene: string, situation: string, choices: string[], explanationDe: string) => {
  const prompt = `${situation}何[なん]と言[い]いますか。`;
  return heard(topic, choices, explanationDe, prompt, { scene, lines: [`N:${prompt}`] });
};

/** One person speaks, the other answers. */
const answer = (p: Pick, topic: string, line: string, choices: string[], explanationDe: string) =>
  heard(topic, choices, explanationDe, line, { lines: [`${p.one(['F', 'M'])}:${line}`] });

/** Yes-or-no actions somebody might want to do in a place. */
const IN_PLACES: [scene: string, place: string, te: string, nai: string, stem: string][] = [
  ['🖼️📷', '美術館[びじゅつかん]', '写真[しゃしん]を撮[と]って', '写真[しゃしん]を撮[と]らないで', '写真[しゃしん]を撮[と]り'],
  ['📚🥪', '図書館[としょかん]', 'パンを食[た]べて', 'パンを食[た]べないで', 'パンを食[た]べ'],
  ['🏥📱', '病院[びょういん]', '電話[でんわ]を使[つか]って', '電話[でんわ]を使[つか]わないで', '電話[でんわ]を使[つか]い'],
  ['🏫🥤', '教室[きょうしつ]', 'ジュースを飲[の]んで', 'ジュースを飲[の]まないで', 'ジュースを飲[の]み'],
  ['🌳⚽', '公園[こうえん]', 'サッカーをして', 'サッカーをしないで', 'サッカーをし'],
  ['🏢🚗', '銀行[ぎんこう]の前[まえ]', '車[くるま]を止[と]めて', '車[くるま]を止[と]めないで', '車[くるま]を止[と]め'],
  ['🚌🍙', 'バスの中[なか]', 'お弁当[べんとう]を食[た]べて', 'お弁当[べんとう]を食[た]べないで', 'お弁当[べんとう]を食[た]べ'],
  ['🏠🎸', '友達[ともだち]の部屋[へや]', 'ギターを弾[ひ]いて', 'ギターを弾[ひ]かないで', 'ギターを弾[ひ]き'],
];

const THINGS_TO_BUY: [scene: string, thing: string][] = [
  ['🍎', 'りんご'], ['👒', '帽子[ぼうし]'], ['☂️', '傘[かさ]'], ['🌹', '花[はな]'], ['🧁', 'ケーキ'], ['👜', 'かばん'], ['⌚', '時計[とけい]'],
  ['🥛', '牛乳[ぎゅうにゅう]'], ['👟', '靴[くつ]'], ['📖', '辞書[じしょ]'], ['🧣', 'マフラー'], ['🍊', 'みかん'],
];

const TOWN: [scene: string, place: string][] = [
  ['🏦', '銀行[ぎんこう]'], ['📮', '郵便局[ゆうびんきょく]'], ['🏥', '病院[びょういん]'], ['📚', '図書館[としょかん]'], ['🚻', 'トイレ'], ['🚉', '駅[えき]'], ['🚏', 'バス停[てい]'], ['🏪', 'コンビニ'], ['🚇', '地下鉄[ちかてつ]の駅[えき]'],
];

const LENDABLE: [scene: string, thing: string][] = [
  ['🖊️', 'ペン'], ['☂️', '傘[かさ]'], ['📖', '辞書[じしょ]'], ['🚲', '自転車[じてんしゃ]'], ['📓', 'ノート'], ['✂️', 'はさみ'], ['📷', 'カメラ'], ['🔑', '鍵[かぎ]'], ['🗺️', '地図[ちず]'],
];

const N4_ALL = [...N4_ACTIVITIES, ...N5_ACTIVITIES];
const favours = N4_ALL.filter((a) => a.favour);
const simpleFavours = N5_ACTIVITIES.filter((a) => a.favour);
const FRIENDS = PERSONS.slice(4);

// ---------------------------------------------------------------- what do you say?

const N5_SAY: Record<string, Build> = {
  sayMayI: (p) => {
    const [scene, place, te, nai, stem] = p.one(IN_PLACES);
    return say('may', `${scene}❓`, `${p.one(FRIENDS)}と${place}にいます。${stem}たいですから、${place.startsWith('友達') ? '友達[ともだち]' : '近[ちか]くの人[ひと]'}に聞[き]きます。`, [`ここで${te}もいいですか。`, `ここで${nai}ください。`, `ここで${stem}ましたか。`], 'Um Erlaubnis fragen: 〜てもいいですか.');
  },
  sayDont: (p) => {
    const [scene, place, te, nai, stem] = p.one(IN_PLACES);
    return say('dont', `${scene}🚫`, `${place}で、${p.one(['子[こ]ども', '男[おとこ]の子[こ]', '女[おんな]の子[こ]', '学生[がくせい]', '知[し]らない人[ひと]'])}が${te}います。でも、ここではだめです。`, [`ここで${nai}ください。`, `ここで${te}ください。`, `ここで${stem}ましょう。`], 'Etwas verbieten: 〜ないでください.');
  },
  sayBuy: (p) => {
    const [scene, thing] = p.one(THINGS_TO_BUY);
    const n = p.one([1, 2, 3]);
    const counted = ['帽子', '傘', 'りんご', 'ケーキ', 'かばん', 'みかん'].some((w) => thing.startsWith(w)) ? THINGS[n] : '';
    return say('buy', `🏪${scene}🙋`, `店[みせ]で${thing}を${counted}買[か]います。店[みせ]の人[ひと]に言[い]います。`, [`${thing}を${counted}ください。`, `${thing}を${counted}どうぞ。`, `${thing}は${counted}いかがですか。`], 'Kaufen: 〜をください. Die beiden anderen Sätze sagt das Personal.');
  },
  sayPrice: (p) => {
    const [scene, thing] = p.one(THINGS_TO_BUY);
    return say('price', `${scene}💴❓`, `${p.one(FRIENDS)}と店[みせ]で${thing}を見[み]ています。値段[ねだん]が分[わ]かりません。`, [`この${thing}はいくらですか。`, `この${thing}はいつですか。`, `この${thing}はだれですか。`], 'Preis: いくらですか.');
  },
  sayWhere: (p) => {
    const [scene, place] = p.one(TOWN);
    return say('where', `${scene}❓🧍`, `${p.one(FRIENDS)}と${place}に行[い]きたいですが、場所[ばしょ]が分[わ]かりません。`, [`すみません、${place}はどこですか。`, `すみません、${place}はどうですか。`, `すみません、${place}はいつですか。`], 'Nach dem Ort fragen: どこ.');
  },
  sayLend: (p) => {
    const [scene, thing] = p.one(LENDABLE);
    return say('lend', `${scene}🤲`, `${thing}を忘[わす]れました。${p.one(FRIENDS)}に頼[たの]みます。`, [`${thing}を貸[か]してください。`, `${thing}を借[か]りてください。`, `${thing}を貸[か]しましょうか。`], 'Der andere soll verleihen: 貸[か]す. Man selbst leiht aus: 借[か]りる.');
  },
  sayInvite: (p) => {
    const a = p.one(N5_ACTIVITIES.filter((x) => ['映画[えいが]を', 'コーヒーを', 'ケーキを', 'カレーを', 'テニスを', '昼[ひる]ごはんを', '歌[うた]を', '写真[しゃしん]を'].includes(x.object)));
    const day = p.one(NEXT_DAYS);
    return say('invite', '👫📅', `${day}、友達[ともだち]といっしょに${does(a, 'tai')}です。`, [`${day}、いっしょに${does(a, 'stem')}ませんか。`, `${day}、いっしょに${does(a, 'mashita')}か。`, `${day}、一人[ひとり]で${does(a, 'te')}ください。`], 'Einladen: いっしょに〜ませんか.');
  },
  sayOffer: (p) => {
    const [scene, trouble, offer] = p.one<[string, string, string]>([
      ['🧓🧳', 'おばあさんのかばんはとても重[おも]いです。', 'かばんを持[も]ち'], ['🥶🪟', '窓[まど]が開[あ]いています。友達[ともだち]は寒[さむ]いです。', '窓[まど]を閉[し]め'],
      ['🌑💡', '部屋[へや]が暗[くら]いです。友達[ともだち]は本[ほん]を読[よ]んでいます。', '電気[でんき]をつけ'], ['🥵❄️', '友達[ともだち]はとても暑[あつ]いです。', '窓[まど]を開[あ]け'],
      ['🗺️🤔', '外国[がいこく]の人[ひと]が道[みち]が分[わ]からなくて、困[こま]っています。', '道[みち]を教[おし]え'], ['☔🧍', '友達[ともだち]は傘[かさ]がありません。わたしは二本[にほん]あります。', '傘[かさ]を貸[か]し'],
      ['📷👨‍👩‍👧', '知[し]らない家族[かぞく]が写真[しゃしん]を撮[と]りたいです。', '写真[しゃしん]を撮[と]り'], ['🍽️🧽', '友達[ともだち]の家[いえ]で晩[ばん]ごはんを食[た]べました。お皿[さら]がたくさんあります。', 'お皿[さら]を洗[あら]い'],
    ]);
    return say('offer', scene, `${trouble.replace(/友達\[ともだち\]/g, p.one(FRIENDS))}手伝[てつだ]いたいです。`, [`${offer}ましょうか。`, `${offer}ましたか。`, `${offer}たくないです。`], 'Hilfe anbieten: 〜ましょうか.');
  },
  sayPlease: (p) => {
    const a = p.one(simpleFavours);
    return say('please', '🙏🙂', `${p.one(FRIENDS)}に頼[たの]みます。${p.one(['明日[あした]', '今日[きょう]'])}、${does(a, 'te')}ほしいです。`, [`すみません、${does(a, 'te')}ください。`, `すみません、${does(a, 'te')}もいいですか。`, `すみません、${does(a, 'mashita')}。`], 'Um etwas bitten: 〜てください.');
  },
};

const N4_SAY: Record<string, Build> = {
  sayWouldYou: (p) => {
    const a = p.one(favours);
    return say('would', '🙏💼', `${p.one(['先生[せんせい]', '会社[かいしゃ]の先輩[せんぱい]', '隣[となり]の人[ひと]'])}に、${does(a, 'te')}ほしいです。`, [`${does(a, 'te')}いただけませんか。`, `${does(a, 'te')}もよろしいですか。`, `${does(a, 'te')}さしあげましょうか。`], 'Höflich bitten: 〜ていただけませんか. Mit 〜てもよろしいですか macht man es selbst.');
  },
  sayLetMe: (p) => {
    const [scene, why, act, wrong] = p.one<[string, string, string, string]>([
      ['🤒💼', '熱[ねつ]があるので、早[はや]く帰[かえ]りたいです。', '早[はや]く帰[かえ]らせて', '早[はや]く帰[かえ]って'],
      ['🤧📞', 'かぜをひいたので、今日[きょう]は仕事[しごと]を休[やす]みたいです。', '今日[きょう]は休[やす]ませて', '今日[きょう]は休[やす]んで'],
      ['🗣️📊', '会議[かいぎ]で自分[じぶん]の意見[いけん]を言[い]いたいです。', '意見[いけん]を言[い]わせて', '意見[いけん]を言[い]って'],
      ['🖨️📄', '会社[かいしゃ]のコピー機[き]を使[つか]いたいです。', 'コピー機[き]を使[つか]わせて', 'コピー機[き]を使[つか]って'],
      ['🧳🏨', '荷物[にもつ]を会社[かいしゃ]に置[お]いておきたいです。', '荷物[にもつ]を置[お]かせて', '荷物[にもつ]を置[お]いて'],
      ['🤔📅', '返事[へんじ]をする前[まえ]に、もう少[すこ]し考[かんが]えたいです。', 'もう少[すこ]し考[かんが]えさせて', 'もう少[すこ]し考[かんが]えて'],
    ]);
    return say('let', scene, `${why}${p.one(['部長[ぶちょう]', '課長[かちょう]', '先輩[せんぱい]', '受付[うけつけ]の人[ひと]'])}に頼[たの]みます。`, [`すみませんが、${act}いただけませんか。`, `すみませんが、${wrong}いただけませんか。`, `すみませんが、${act}あげましょうか。`], 'Selbst etwas tun dürfen: Kausativ + いただけませんか.');
  },
  sayAdvice: (p) => {
    const [scene, trouble, tara, tai, past] = p.one<[string, string, string, string, string]>([
      ['🤒', '友達[ともだち]はかぜをひいて、つらそうです。', '病院[びょういん]に行[い]ったら', '病院[びょういん]に行[い]きたい', '病院[びょういん]に行[い]ってしまいました'],
      ['😴', '友達[ともだち]は昨日[きのう]寝[ね]ていないので、眠[ねむ]そうです。', '少[すこ]し休[やす]んだら', '少[すこ]し休[やす]みたい', '少[すこ]し休[やす]んでしまいました'],
      ['📱💥', '友達[ともだち]の携帯[けいたい]がよく壊[こわ]れます。', '新[あたら]しいのを買[か]ったら', '新[あたら]しいのを買[か]いたい', '新[あたら]しいのを買[か]ってしまいました'],
      ['📚😵', '友達[ともだち]は宿題[しゅくだい]が分[わ]からなくて困[こま]っています。', '先生[せんせい]に聞[き]いてみたら', '先生[せんせい]に聞[き]きたい', '先生[せんせい]に聞[き]いてしまいました'],
      ['👛❓', '友達[ともだち]は駅[えき]で財布[さいふ]をなくしました。', '駅[えき]の人[ひと]に聞[き]いてみたら', '駅[えき]の人[ひと]に聞[き]きたい', '駅[えき]の人[ひと]に聞[き]いてしまいました'],
      ['🏃⏰', '友達[ともだち]は電車[でんしゃ]に間[ま]に合[あ]いそうにありません。', 'タクシーに乗[の]ったら', 'タクシーに乗[の]りたい', 'タクシーに乗[の]ってしまいました'],
    ]);
    return say('advice', scene, `${trouble}友達[ともだち]にアドバイスをします。`.replace(/友達\[ともだち\]/g, p.one(FRIENDS)), [`${tara}どう？`, `${tai}なあ。`, `${past}。`], 'Rat geben: 〜たらどう.');
  },
  sayCarry: (p) => {
    const [scene, trouble, offer] = p.one<[string, string, string]>([
      ['🧑‍💼🧳', 'お客[きゃく]さんが重[おも]い荷物[にもつ]を持[も]っています。', '荷物[にもつ]をお持[も]ち'],
      ['📷👫', '観光客[かんこうきゃく]が二人[ふたり]で写真[しゃしん]を撮[と]りたそうです。', '写真[しゃしん]をお撮[と]り'],
      ['🗺️🧓', 'お客[きゃく]さんが駅[えき]までの道[みち]が分[わ]からなくて、困[こま]っています。', '地図[ちず]をお見[み]せ'],
      ['☔🏢', '雨[あめ]が降[ふ]り始[はじ]めました。お客[きゃく]さんは傘[かさ]を持[も]っていません。', '傘[かさ]をお貸[か]し'],
      ['🚕🧑‍💼', 'お客[きゃく]さんがこれから空港[くうこう]に行[い]きます。', 'タクシーをお呼[よ]び'],
    ]);
    return say('carry', scene, `${trouble.replace('お客[きゃく]さん', p.one(['お客[きゃく]さん', '先生[せんせい]', '社長[しゃちょう]', '部長[ぶちょう]']))}手伝[てつだ]いたいです。`, [`${offer}しましょうか。`, `${offer}になりましたか。`, `${offer}ください。`], 'Eigenes Tun bescheiden anbieten: お〜する + ましょうか.');
  },
  sayAhead: (p) => {
    const [scene, why, te, nai] = p.one<[string, string, string, string]>([
      ['📊🖨️', 'Z会議[かいぎ]があります。後輩[こうはい]に準備[じゅんび]を頼[たの]みます。', '資料[しりょう]をコピーして', '資料[しりょう]をコピーしなくて'],
      ['🎉🥤', 'Zパーティーをします。弟[おとうと]に準備[じゅんび]を頼[たの]みます。', '飲[の]み物[もの]を冷[ひ]やして', '飲[の]み物[もの]を冷[ひ]やさなくて'],
      ['🏨📞', 'Z旅行[りょこう]に行[い]きます。友達[ともだち]に準備[じゅんび]を頼[たの]みます。', 'ホテルを予約[よやく]して', 'ホテルを予約[よやく]しなくて'],
      ['🧹👪', 'Z両親[りょうしん]が来[き]ます。妹[いもうと]に準備[じゅんび]を頼[たの]みます。', '部屋[へや]を掃除[そうじ]して', '部屋[へや]を掃除[そうじ]しなくて'],
      ['🪑👥', 'Z友達[ともだち]が十人[じゅうにん]来[き]ます。兄[あに]に準備[じゅんび]を頼[たの]みます。', 'いすを並[なら]べて', 'いすを並[なら]べなくて'],
    ]);
    return say('ahead', scene, filler(p)(why), [`${te}おいてください。`, `${te}しまいました。`, `${nai}もいいですよ。`], 'Etwas im Voraus erledigen: 〜ておく.');
  },
  saySorry: (p) => {
    const [scene, happened, sorry] = p.one<[string, string, string]>([
      ['📖☕', '借[か]りた本[ほん]を汚[よご]しました。', '本[ほん]を汚[よご]してしまって'], ['📷💥', '借[か]りたカメラを壊[こわ]しました。', 'カメラを壊[こわ]してしまって'], ['☂️❓', '借[か]りた傘[かさ]をなくしました。', '傘[かさ]をなくしてしまって'],
      ['⏰🏃', '約束[やくそく]の時間[じかん]に遅[おく]れました。', '遅[おそ]くなってしまって'], ['🥤👕', '友達[ともだち]の服[ふく]にジュースをこぼしました。', '服[ふく]を汚[よご]してしまって'], ['📞😶', '電話[でんわ]をする約束[やくそく]を忘[わす]れました。', '電話[でんわ]を忘[わす]れてしまって'],
      ['🍽️💥', '友達[ともだち]の家[いえ]でコップを割[わ]りました。', 'コップを割[わ]ってしまって'],
    ]);
    const who = p.one(FRIENDS);
    return say('sorry', scene, `${happened}${who}に謝[あやま]ります。`, [`${sorry}、すみません。`, `${sorry}、よかったですね。`, `${sorry}、大変[たいへん]ですね。`], 'Entschuldigen: 〜てしまって、すみません.');
  },
  sayHowTo: (p) => {
    const [scene, thing, way] = p.one<[string, string, string]>([
      ['🖨️❓', 'コピー機[き]', '使[つか]い方[かた]'], ['🧺❓', '洗濯機[せんたくき]', '使[つか]い方[かた]'], ['🎫❓', '切符[きっぷ]', '買[か]い方[かた]'], ['🍲❓', 'この料理[りょうり]', '作[つく]り方[かた]'], ['🈁❓', 'この漢字[かんじ]', '読[よ]み方[かた]'],
      ['👘❓', '着物[きもの]', '着[き]方[かた]'], ['🥢❓', 'はし', '持[も]ち方[かた]'],
    ]);
    return say('how', scene, `${thing}の${way}が分[わ]かりません。${p.one(['近[ちか]くの人[ひと]', '先輩[せんぱい]', '先生[せんせい]'])}に聞[き]きます。`, [`${thing}の${way}を教[おし]えていただけませんか。`, `${thing}の${way}を教[おし]えてあげましょうか。`, `${thing}の${way}を教[おし]えてもいいですか。`], 'Der andere soll erklären: 教[おし]えていただけませんか.');
  },
};

// ---------------------------------------------------------------- which answer fits?

const N5_ANSWER: Record<string, Build> = {
  answerWhen: (p) => {
    const a = p.one(N5_ACTIVITIES.filter((x) => x.place));
    const day = p.one(['昨日[きのう]', '先週[せんしゅう]', '日曜日[にちようび]', '一昨日[おととい]']);
    return answer(p, 'when', `いつ${does(a, 'mashita')}か。`, [`${day}です。`, `${a.place}です。`, `${p.one(FRIENDS)}とです。`], 'いつ fragt nach der Zeit.');
  },
  answerWhere: (p) => {
    const a = p.one(N5_ACTIVITIES.filter((x) => x.place));
    return answer(p, 'where', `どこで${does(a, 'mashita')}か。`, [`${a.place}です。`, `${p.one(['昨日[きのう]', '日曜日[にちようび]'])}です。`, `${p.one(FRIENDS)}とです。`], 'どこ fragt nach dem Ort.');
  },
  answerWho: (p) => {
    const place = p.one(['京都[きょうと]', '海[うみ]', '映画館[えいがかん]', '動物園[どうぶつえん]', 'デパート', '東京[とうきょう]']);
    return answer(p, 'who', `だれと${place}へ行[い]きましたか。`, [`${p.one(PERSONS)}と行[い]きました。`, `${p.one(['電車[でんしゃ]', 'バス', '車[くるま]'])}で行[い]きました。`, `${p.one(PAST_DAYS)}行[い]きました。`], 'だれと = mit wem.');
  },
  answerHow: (p) => {
    const place = p.one(['会社[かいしゃ]', '学校[がっこう]', '大学[だいがく]', '図書館[としょかん]', '病院[びょういん]']);
    return answer(p, 'how', `${place}まで何[なん]で行[い]きますか。`, [`${p.one(['電車[でんしゃ]', 'バス', '自転車[じてんしゃ]', '地下鉄[ちかてつ]'])}で行[い]きます。`, `${p.one(PERSONS)}と行[い]きます。`, `${spokenTime(p.one([7, 8, 8.5, 9]))}に行[い]きます。`], '何[なん]で fragt nach dem Verkehrsmittel.');
  },
  answerAlready: (p) => {
    const a = p.one(N5_ACTIVITIES.filter((x) => ['宿題[しゅくだい]を', '昼[ひる]ごはんを', '手紙[てがみ]を', '新聞[しんぶん]を', '野菜[やさい]を', '部屋[へや]を', '花[はな]を', '靴[くつ]を'].includes(x.object)));
    return answer(p, 'already', `もう${does(a, 'mashita')}か。`, ['いいえ、まだです。', `いいえ、もう${does(a, 'mashita')}。`, 'はい、まだです。'], 'Noch nicht: いいえ、まだです.');
  },
  answerInvite: (p) => {
    const a = p.one(N5_ACTIVITIES.filter((x) => x.experience || ['映画[えいが]を', 'コーヒーを', '昼[ひる]ごはんを', '日本語[にほんご]を', '写真[しゃしん]を'].includes(x.object)).filter((x) => !x.object.startsWith('車')));
    return answer(p, 'invite', `${p.one(NEXT_DAYS)}、いっしょに${does(a, 'stem')}ませんか。`, [`ええ、${does(a, 'mashou')}。`, `ええ、${does(a, 'mashita')}。`, `いいえ、${does(a, 'mashou')}。`], 'Eine Einladung annehmen: ええ、〜ましょう.');
  },
  answerMayI: (p) => {
    const [, , te, , stem] = p.one(IN_PLACES);
    return answer(p, 'may', `ここで${te}もいいですか。`, ['ええ、どうぞ。', `ええ、${stem}ました。`, 'いいえ、どういたしまして。'], 'Erlauben: ええ、どうぞ.');
  },
  answerWhich: (p) => {
    const [a, b] = p.one([['犬[いぬ]', '猫[ねこ]'], ['コーヒー', '紅茶[こうちゃ]'], ['肉[にく]', '魚[さかな]'], ['夏[なつ]', '冬[ふゆ]'], ['海[うみ]', '山[やま]'], ['りんご', 'みかん'], ['サッカー', 'テニス'], ['春[はる]', '秋[あき]']].map((x) => p.some(x, 2)));
    return answer(p, 'which', `${a}と${b}と、どちらが好[す]きですか。`, [`${a}のほうが好[す]きです。`, `はい、${a}が好[す]きです。`, `${a}と${b}があります。`], 'どちら verlangt eine Auswahl: 〜のほうが.');
  },
  answerPrice: (p) => {
    const [, thing] = p.one(THINGS_TO_BUY);
    return answer(p, 'price', `その${thing}はいくらでしたか。`, [`${printedYen(p.one([300, 500, 800, 1500, 2000, 4000]))}でした。`, `${THINGS[p.one([2, 3, 4])]}でした。`, `${p.one(['駅[えき]の前[まえ]の店[みせ]', 'デパート', 'スーパー'])}でした。`], 'いくら fragt nach dem Preis.');
  },
  answerWhy: (p) => {
    const [what, why] = p.one([['昨日[きのう]学校[がっこう]を休[やす]みました', '熱[ねつ]がありました'], ['パーティーに来[き]ませんでした', '仕事[しごと]がありました'], ['朝[あさ]ごはんを食[た]べませんでした', '時間[じかん]がありませんでした'], ['昨日[きのう]早[はや]く帰[かえ]りました', '頭[あたま]が痛[いた]かったです'], ['タクシーで来[き]ました', '電車[でんしゃ]がありませんでした'], ['窓[まど]を開[あ]けました', '部屋[へや]が暑[あつ]かったです']]);
    return answer(p, 'why', `どうして${what}か。`, [`${why}から。`, `はい、${what}。`, `${p.one(PERSONS)}と${p.one(['日曜日[にちようび]', '土曜日[どようび]'])}です。`], 'どうして verlangt einen Grund mit から.');
  },
  answerWhose: (p) => {
    const [, thing] = p.one(LENDABLE);
    const who = p.one(FRIENDS);
    return answer(p, 'whose', `これはだれの${thing}ですか。`, [`${who}のです。`, `${who}です。`, `${who}がいます。`], 'Wem gehört es: 〜のです.');
  },
};

const N4_ANSWER: Record<string, Build> = {
  answerFavour: (p) => {
    const a = p.one(favours);
    return answer(p, 'favour', `すみませんが、${does(a, 'te')}くれませんか。`, ['ええ、いいですよ。', `ええ、${does(a, 'te')}くれました。`, `いいえ、${does(a, 'te')}ください。`], 'Eine Bitte annehmen: いいですよ.');
  },
  answerEver: (p) => {
    const a = p.one(N4_ALL.filter((x) => x.experience));
    return answer(p, 'ever', `${does(a, 'ta')}ことがありますか。`, p.one([['いいえ、一度[いちど]もありません。', 'いいえ、何度[なんど]もあります。', 'はい、一度[いちど]もありません。'], ['ええ、何度[なんど]かあります。', 'ええ、一度[いちど]もありません。', `いいえ、${p.one(PAST_DAYS)}${does(a, 'mashita')}。`]]), 'Nach der Erfahrung gefragt: ある oder ない, passend zu ja oder nein.');
  },
  answerAdvice: (p) => {
    const [advice, try_, over] = p.one([['先生[せんせい]に相談[そうだん]したら', '相談[そうだん]してみます', '相談[そうだん]されました'], ['もう少[すこ]し早[はや]く寝[ね]たら', '今日[きょう]は早[はや]く寝[ね]ます', '早[はや]く寝[ね]させました'], ['薬[くすり]を飲[の]んだら', '飲[の]んでみます', '飲[の]まれました'], ['インターネットで調[しら]べたら', '調[しら]べてみます', '調[しら]べられました'], ['もう一度[いちど]電話[でんわ]したら', '電話[でんわ]してみます', '電話[でんわ]させました'], ['駅[えき]の人[ひと]に聞[き]いたら', '聞[き]いてみます', '聞[き]かれました']]);
    return answer(p, 'advice', `${advice}どうですか。`, [`そうですね。${try_}。`, `そうですね。${over}。`, 'いいえ、どうもしませんでした。'], 'Einen Rat annehmen: そうですね、〜てみます.');
  },
  answerMust: (p) => {
    const a = p.one(favours);
    return answer(p, 'must', `今日[きょう]、${does(a, 'nakereba')}なりませんか。`, p.one([[`いいえ、${does(a, 'nakute')}もいいですよ。`, `いいえ、${does(a, 'nakereba')}なりません。`, `はい、${does(a, 'nakute')}もいいですよ。`], ['はい、お願[ねが]いします。', `はい、${does(a, 'nakute')}もいいですよ。`, `いいえ、${does(a, 'nakereba')}なりません。`]]), 'Nein, nicht nötig: 〜なくてもいい. Ja: Pflicht.');
  },
  answerBad: (p) => {
    const news = p.one(['電車[でんしゃ]の中[なか]に傘[かさ]を忘[わす]れてしまいました', '財布[さいふ]をなくしてしまいました', '携帯[けいたい]が壊[こわ]れてしまいました', '家[いえ]の鍵[かぎ]をなくしてしまいました', '自転車[じてんしゃ]を盗[ぬす]まれてしまいました', '旅行[りょこう]の写真[しゃしん]を全部[ぜんぶ]消[け]してしまいました']);
    return answer(p, 'news', `${p.one(['昨日[きのう]', '今朝[けさ]', 'さっき'])}、${news}。`, ['それは大変[たいへん]ですね。', 'それはよかったですね。', 'それは楽[たの]しみですね。'], 'Mitgefühl: それは大変[たいへん]ですね.');
  },
  answerGood: (p) => {
    const news = p.one(['息子[むすこ]が大学[だいがく]に合格[ごうかく]したんです', '来月[らいげつ]、結婚[けっこん]することになりました', '日本語[にほんご]の試験[しけん]に合格[ごうかく]しました', '子[こ]どもが生[う]まれたんです', 'やっと仕事[しごと]が見[み]つかりました', '試合[しあい]で一番[いちばん]になりました']);
    return answer(p, 'news', `${p.one(['実[じつ]は、', 'おかげさまで、', ''])}${news}。`, ['それはおめでとうございます。', 'それは残念[ざんねん]でしたね。', 'どうぞお大事[だいじ]に。'], 'Zu guten Nachrichten gratuliert man: おめでとうございます.');
  },
  answerDeadline: (p) => {
    const thing = p.one(['このレポート', 'この書類[しょるい]', 'この宿題[しゅくだい]', 'この申込書[もうしこみしょ]', 'お金[かね]']);
    const day = p.one(WEEKDAYS);
    return answer(p, 'deadline', `${thing}、いつまでに出[だ]せばいいですか。`, [`${day}までにお願[ねが]いします。`, `${day}に出[だ]しました。`, `${day}からずっと休[やす]みです。`], 'いつまでに fragt nach der Frist: 〜までに.');
  },
  answerDuration: (p) => {
    const place = p.one(['空港[くうこう]', '駅[えき]', '会場[かいじょう]', '市役所[しやくしょ]', '美術館[びじゅつかん]', '工場[こうじょう]']);
    return answer(p, 'duration', `ここから${place}まで、どのくらいかかりますか。`, [`${minutes(p.one([10, 15, 20, 25, 30, 40, 50, 60, 70, 90]))}ぐらいです。`, `${p.one(['三回[さんかい]', '二回[にかい]', '四回[よんかい]'])}ぐらいです。`, `${p.one(['三人[さんにん]', '二人[ふたり]', '五人[ごにん]'])}ぐらいです。`], 'どのくらいかかりますか fragt hier nach der Dauer.');
  },
  answerArrived: (p) => {
    const who = p.one(FRIENDS);
    return answer(p, 'arrived', `${who}はもう来[き]ましたか。`, p.one([['いいえ、でも、もうすぐ来[く]るはずです。', 'いいえ、もう来[き]ているはずです。', 'はい、まだ来[き]ていません。'], [`ええ、${spokenTime(p.one([9, 10, 11, 13, 14]))}ごろ来[き]ました。`, 'ええ、まだ来[き]ていないんです。', 'いいえ、さっき来[き]ました。']]), 'もう来[き]た und まだ来[き]ていない schließen sich aus.');
  },
  answerForecast: (p) => {
    const [news, reply, w1, w2] = p.one([
      ['雨[あめ]が降[ふ]る', '傘[かさ]を持[も]って行[い]きます', '傘[かさ]を忘[わす]れておきます', '窓[まど]を開[あ]けて出[で]かけます'],
      ['とても寒[さむ]くなる', 'コートを着[き]て行[い]きます', 'コートを脱[ぬ]いで行[い]きます', '窓[まど]を開[あ]けて寝[ね]ます'],
      ['道[みち]がとても込[こ]む', '早[はや]く家[いえ]を出[で]ます', 'ゆっくり家[いえ]を出[で]ます', '車[くるま]が好[す]きでした'],
      ['電車[でんしゃ]が止[と]まる', 'バスで行[い]きます', '電車[でんしゃ]に乗[の]ります', '電車[でんしゃ]で帰[かえ]ってきました'],
      ['あの店[みせ]は休[やす]みだ', '別[べつ]の店[みせ]に行[い]きましょう', 'あの店[みせ]で食[た]べましょう', 'あの店[みせ]で買[か]っておきます'],
    ]);
    return answer(p, 'forecast', `${p.one(['明日[あした]', '来週[らいしゅう]の土曜日[どようび]', '今度[こんど]の日曜日[にちようび]'])}は、${news}そうですよ。`, [`じゃ、${reply}。`, `じゃ、${w1}。`, `じゃ、${w2}。`], '〜そうです = ich habe gehört, dass. Die Antwort zieht daraus den passenden Schluss.');
  },
  answerHelp: (p) => {
    const a = p.one(favours);
    return answer(p, 'help', `忙[いそが]しそうですね。わたしが${does(a, 'mashou')}か。`, ['ありがとうございます。お願[ねが]いします。', 'いいえ、どういたしまして。', `ええ、わたしが${does(a, 'te')}あげました。`], 'Hilfe annehmen: お願[ねが]いします.');
  },
  answerStill: (p) => {
    const a = p.one(favours);
    return answer(p, 'still', `${does(a, 'te')}しまいましたか。`, ['いいえ、今[いま]しているところです。', 'いいえ、もう終[お]わったところです。', 'はい、これからするところです。'], '〜ているところ = gerade dabei, also noch nicht fertig.');
  },
};

export const SCENE_TEMPLATES: ExamTemplate[] = [
  ...templates('N5', 'listenUtterance', N5_SAY),
  ...templates('N4', 'listenUtterance', N4_SAY),
  ...templates('N5', 'listenResponse', N5_ANSWER),
  ...templates('N4', 'listenResponse', N4_ANSWER),
];
