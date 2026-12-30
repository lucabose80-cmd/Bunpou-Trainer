import { GENERATOR_EXTRA_VOCAB } from '../../data/generatorVocab';
import { FULL_VOCAB_LIST } from '../../data/vocabBank';
import { conjugateVerb, VerbClass } from '../japaneseConjugator';
import { katakanaToHiragana } from '../romajiToKana';

/**
 * Word forms the sentence check knows, each with the kinds of words it may follow.
 *
 * Tags: `N:thing` noun with its class, `NA` な-adjective, `V:te` / `A:ku` verb or い-adjective with its form,
 * `COP:desu` copula, `P:は` particle, `C` conjunction inside a sentence, `ADV`, `ADN` (この), `BOS` sentence start.
 */
export interface Form {
  tag: string;
  /** Dictionary form in hiragana. */
  lemma: string;
  /** Tags that may stand in front of it. */
  after: RegExp;
  cost: number;
  /** Class of verbs, needed to build the right form in a correction. */
  verb?: { kana: string; verbClass: VerbClass };
  /** Set on typical wrong forms: the right one. */
  right?: string;
  wrongDe?: string;
}

const words = (text: string) => new Set(text.trim().split(/\s+/));

const PERSON = words(`私 あなた 彼 彼女 人 男 女 子供 子ども 家族 父 母 兄 姉 弟 妹 両親 友達 友だち 先生 学生 医者 社員 社長 先輩 後輩 部長 客 お客様
  店員 警察 日本人 外国人 田中 山田 佐藤 鈴木 誰 会社員 上司 部下 同僚 留学生 祖父 祖母 夫婦 妻 息子 娘 恋人 どなた 誰か 一人 二人 大人 大勢 男の子 女の子
  男の人 女の人 お父さん お母さん お兄さん お姉さん おじいさん おばあさん おじさん おばさん 奥さん 兄弟 自分 皆さん みんな 生徒 警官 お巡りさん 僕 君 彼ら 皆 夫 家内
  ご主人 主人 親 子 お子さん お嬢さん 赤ちゃん 赤ん坊 男性 女性 市民 泥棒 大学生 高校生 運転手 公務員 看護師 歯医者 アナウンサー 課長 校長 友人 知り合い 姉妹 若者
  国民 年寄り 教師 選手 軍人 老人 他人 著者 旅人 作家 王子`);
const ANIMAL = words('犬 猫 鳥 魚 虫 動物 ペット 小鳥 金魚 馬 牛');
const PLACE = words(`カフェ 図書館 部屋 駅 公園 学校 レストラン スーパー 病院 郵便局 銀行 空港 本屋 映画館 美術館 会社 台所 大学 海 山 ホテル デパート プール コンビニ
  東京 京都 大阪 日本 家 玄関 トイレ 高校 教室 店 喫茶店 事務所 工場 交番 町 市 国 外国 世界 上 下 中 外 前 後ろ 左 右 隣 間 場所 ここ そこ あそこ どこ
  庭 廊下 アパート 旅館 温泉 神社 寺 お寺 城 島 湖 川 森 都会 田舎 大使館 市役所 会議室 小学校 中学校 薬局 うち 食堂 八百屋 動物園 屋上 教会 ドイツ アメリカ 中国
  奈良 北海道 ベルリン ヨーロッパ 近く 遠く 近所 村 海岸 港 駐車場 横浜 沖縄 富士山 水族館 博物館 お風呂 こちら そちら あちら どちら`);
const TIME = words(`今日 明日 昨日 毎日 来週 先週 今朝 今晩 週末 来月 来年 毎朝 毎晩 毎週 毎月 毎年 今 朝 昼 晩 夜 今週 今月 先月 今年 去年 月曜日 火曜日 水曜日
  木曜日 金曜日 土曜日 日曜日 日曜 春 夏 秋 冬 一日 一時 五分 十分 一時間 午前 午後 誕生日 夕方 二日 三日 四日 五日 六日 七日 八日 九日 十日 二十日 明後日 一昨日 一昨年
  再来年 昨夜 一月 二月 三月 四月 五月 六月 七月 八月 九月 十月 夏休み 昼休み 休み いつ 今度 今夜 昼間 この間 この頃 再来週 再来月 昔 正月 最近 将来 未来 半分 九時 七時 六時
  五時 二時 何時 四時半 三日後 後 あと 前 毎回 たった今 一度 一回 一週間 途中 最初 最後 子供の頃 翌日 連休 授業中 時 しばらく`);
const NUMBER = words(`一つ 二つ 三つ 四つ 五つ 六つ 七つ 八つ 九つ 一人 二人 一冊 一枚 一匹 一本 三本 六本 八本 十本 何本 三杯 六杯 三匹 六匹 八匹 十匹 一個 六個 八個 十個 八冊 十冊
  百円 三百 六百 八百 二千 三千 八千 一万 何歳 二十歳 一歳 八歳 十歳 一杯 全部 みんな 半分 大勢 いくつ いくら 何枚 一階 三階 六階 八階 十階 一分 三分 四分 六分 八分 何分 一泊 十 百 千 万`);
const NA = words(`好き 上手 下手 元気 静か 便利 有名 親切 簡単 大切 大変 暇 自由 特別 必要 安全 危険 丁寧 失礼 不安 新鮮 丈夫 真面目 複雑 適当 熱心 無理 不思議 結構 大丈夫 同じ 嫌
  にぎやか 立派 大好き 変 別 大事 残念 普通 不便 邪魔 盛ん 確か だめ 急 色々 病気 きれい 嫌い 無料 完全 様々 身近 健康 平和 楽`);
const ADVERBS = words(`とても 少し たくさん いつも 時々 あまり 全然 まだ ゆっくり 一緒に 全部 本当に もちろん きっと ぜひ さっき やっと そろそろ 必ず たぶん ほとんど かなり すっかり はっきり
  しっかり ちゃんと だんだん ついに ちょうど 別々 なかなか いきなり そのまま 一番 よく すぐ もう ずっと また もっと ちょっと どうぞ どうも 初めて まず これから たまに 大抵 特に 最も 非常に 随分
  大分 やはり どんどん 決して ちっとも それほど できるだけ 一生懸命 そんなに まっすぐ ようやく ますます なるべく もうすぐ しばらく とうとう だいたい どうして なぜ どう いかが 毎日 多分 一度も もう一度 こう そう
  先に 次に 再び 一斉に 朝早く 早めに 自分で 一人で みんなで 何か 何も 誰も どこか どこも どこへも どこにも 他に なるほど 例えば 絶対に 急に 実は 主に`);
const CONJUNCTIONS = words('じゃあ では それでは でも しかし そして それから だから それで それに けれども または ですから 例えば もし ああ さあ ええ うん はい いいえ いや ううん もしもし すみません ごめんなさい');
const ADNOMINAL = words('この その あの どの こんな そんな あんな どんな 大きな 小さな 色々な いろんな ある 次の');
/** Vocabulary entries that end like a verb but are none, or that the lists above cover. */
const NO_VERB = words(`ぶどう そう どう こう もう よく すぐ まっすぐ いつ いくつ ようやく ますます なるべく もうすぐ しばらく とうとう ごちそう 近く 遠く 向こう 朝早く 〜ずつ ございます 布団を敷く
  役に立つ おいでになる ご覧になる 一つ 二つ 三つ 四つ 五つ 六つ 七つ 八つ 九つ`);
const NO_ADJECTIVE = words('嫌い きれい だいたい はい 下さい 〜ぐらい お手洗い お祝い お見舞い 匂い 知り合い 勢い 円い くらい');
/** Verbs on -iる / -eる that are conjugated like 飲む. */
const GODAN_RU = words('帰る 入る 走る 知る 要る 切る 減る 滑る 参る まいる 煎る 伐る 蹴る しゃべる');
/** Their ます stem ends in い. */
const POLITE_GODAN = words('いらっしゃる なさる くださる おっしゃる');

const EXTRA: [string, string, string][] = [
  ['ドイツ', 'どいつ', 'N:place'], ['ベルリン', 'べるりん', 'N:place'], ['ヨーロッパ', 'よーろっぱ', 'N:place'], ['北海道', 'ほっかいどう', 'N:place'],
  ['ドイツ語', 'どいつご', 'N:thing'], ['ドイツ人', 'どいつじん', 'N:person'], ['中国語', 'ちゅうごくご', 'N:thing'], ['中国人', 'ちゅうごくじん', 'N:person'],
  ['アメリカ人', 'あめりかじん', 'N:person'], ['山田', 'やまだ', 'N:person'], ['鈴木', 'すずき', 'N:person'], ['子ども', 'こども', 'N:person'],
  ['スープ', 'すーぷ', 'N:thing'], ['おにぎり', 'おにぎり', 'N:thing'], ['ごはん', 'ごはん', 'N:thing'], ['ピザ', 'ぴざ', 'N:thing'], ['パスタ', 'ぱすた', 'N:thing'],
  ['サッカー', 'さっかー', 'N:thing'], ['お水', 'おみず', 'N:thing'], ['お名前', 'おなまえ', 'N:thing'], ['字', 'じ', 'N:thing'], ['留学', 'りゅうがく', 'N:thing'],
  ['今朝', 'けさ', 'N:time'], ['皆', 'みんな', 'N:person'], ['何', 'なに', 'N:thing'], ['何', 'なん', 'N:thing'], ['いろいろ', 'いろいろ', 'NA'], ['嫌', 'いや', 'NA'],
  ['一度も', 'いちども', 'ADV'], ['もう一度', 'もういちど', 'ADV'], ['何か', 'なにか', 'ADV'], ['何も', 'なにも', 'ADV'], ['誰も', 'だれも', 'ADV'], ['どこも', 'どこも', 'ADV'],
  ['どこか', 'どこか', 'ADV'], ['先に', 'さきに', 'ADV'], ['すごく', 'すごく', 'ADV'], ['こんなに', 'こんなに', 'ADV'], ['フランス語', 'ふらんすご', 'N:thing'], ['ご利用', 'ごりよう', 'N:okeigo'], ['お荷物', 'おにもつ', 'N:thing'], ['少々', 'しょうしょう', 'ADV'], ['駅員', 'えきいん', 'N:person'], ['中止', 'ちゅうし', 'N:thing'], ['ありがとう', 'ありがとう', 'CONJ'], ['一人で', 'ひとりで', 'ADV'], ['自分で', 'じぶんで', 'ADV'], ['ずっと', 'ずっと', 'ADV'],
  ['もし', 'もし', 'ADV'], ['多分', 'たぶん', 'ADV'], ['やっぱり', 'やっぱり', 'ADV'], ['すみません', 'すみません', 'CONJ'], ['ですから', 'ですから', 'CONJ'], ['ううん', 'ううん', 'CONJ'], ['いや', 'いや', 'CONJ'],
  ['いろんな', 'いろんな', 'ADN'], ['気', 'き', 'N:thing'], ['お客', 'おきゃく', 'N:person'], ['生', 'なま', 'N:thing'], ['すぐに', 'すぐに', 'ADV'], ['半年', 'はんとし', 'N:time'], ['お金', 'おかね', 'N:thing'],
];

const EXTRA_VERBS: [string, string][] = [['いける', 'いける'], ['失礼する', 'しつれいする'], ['ダンスする', 'だんすする'], ['しまう', 'しまう'],  ['出来る', 'できる'], ['留学する', 'りゅうがくする'], ['世話する', 'せわする'], ['メモする', 'めもする'], ['ノックする', 'のっくする'],
  ['見える', 'みえる'], ['気づく', 'きづく'], ['乗り遅れる', 'のりおくれる'], ['預かる', 'あずかる'], ['緊張する', 'きんちょうする'], ['気をつける', 'きをつける'], ['しゃべる', 'しゃべる'], ['ジョギングする', 'じょぎんぐする'], ['キャンプする', 'きゃんぷする'], ['食事する', 'しょくじする'],
  ['仕事する', 'しごとする'], ['用意する', 'よういする'], ['出席する', 'しゅっせきする'], ['紹介する', 'しょうかいする'], ['翻訳する', 'ほんやくする'], ['コピーする', 'こぴーする'], ['キャンセルする', 'きゃんせるする'], ['利用する', 'りようする'], ['ダウンロードする', 'だうんろーどする'],
  ['約束する', 'やくそくする'], ['質問する', 'しつもんする'], ['注意する', 'ちゅういする'], ['返事する', 'へんじする'], ['研究する', 'けんきゅうする'], ['計画する', 'けいかくする']];

const HIRAGANA_END = /[うくぐすつぬぶむる]$/;

// What may stand in front of a word. The patterns run against the tag of the previous word.
const LINKED = 'BOS|P:(?!nom)|C$|ADV|N:(?:time|num|when)|V:(?:te|naide|zuni|nakute|nakereba|naitara|ba|tara|nagara|tari)|A:(?:ku$|kute|kunakute|ba|tara|tari)|COP:(?:de|ba|tara)$';
const PLAIN = 'V:(?:dict|nai|ta|nakatta)$|A:(?:i|nai|katta|nakatta)$|COP:(?:janai|datta|janakatta)$';
const POLITE = 'V:(?:pol|polpast|mashou)|COP:(?:desu|deshita|polneg|deshou)';
const NOMINAL = 'N:|NA';
const re = (...parts: string[]) => new RegExp(`^(?:${parts.join('|')})`);
const AFTER = {
  noun: re(LINKED, PLAIN, 'ADN', 'COP:na'),
  adjective: re(LINKED, 'ADN'),
  predicate: re(LINKED),
  adverb: re(LINKED, PLAIN, 'ADN'),
  any: /^/,
  plain: re(PLAIN),
  nominal: re(NOMINAL, 'P:(?:から|まで|だけ|など|より|くらい)'),
  guess: re(PLAIN, NOMINAL, 'P:(?:から|まで|だけ|の$)'),
  clause: re(PLAIN, POLITE, 'COP:da'),
};

const lexicon = new Map<string, Form[]>();
let longest = 0;

function add(surface: string, form: Form) {
  if (!surface) return;
  const key = katakanaToHiragana(surface);
  const list = lexicon.get(key);
  if (list) {
    if (!list.some((f) => f.tag === form.tag && f.lemma === form.lemma && f.right === form.right && f.after.source === form.after.source)) list.push(form);
  } else lexicon.set(key, [form]);
  longest = Math.max(longest, key.length);
}

interface Word {
  jp: string;
  kana: string;
}

/** Adds one form in kanji and in kana. */
function addBoth(word: Word, form: Omit<Form, 'lemma'> & { lemma?: string }, change: (text: string) => string = (t) => t) {
  const full = { lemma: katakanaToHiragana(word.kana), ...form };
  add(change(word.kana), full);
  if (word.jp !== word.kana) add(change(word.jp), full);
}

export function verbClassOf(jp: string, kana: string): VerbClass {
  if (/する$/.test(jp)) return 'suru';
  if (jp === '来る' || kana === 'くる') return 'kuru';
  if (!/る$/.test(kana) || GODAN_RU.has(jp) || POLITE_GODAN.has(jp)) return 'godan';
  return /[いきしちにひみりぎじびえけせてねへめれげぜでべ]る$/.test(kana) ? 'ichidan' : 'godan';
}

type FormName = 'te' | 'ta' | 'nai' | 'masuStem' | 'ba' | 'volitional' | 'dict' | 'potential' | 'passive' | 'causative' | 'causativePassive';

export function verbForm(verb: { kana: string; verbClass: VerbClass }, form: FormName): string {
  if (verb.kana === 'ある' && form === 'nai') return 'ない';
  return conjugateVerb({ dict: verb.kana, kana: verb.kana, ruby: verb.kana, verbClass: verb.verbClass }, form).kana;
}

function addVerb(jp: string, kana: string, after: RegExp, cost = 2, derive = true, verbClass = verbClassOf(jp, kana), lemma = kana) {
  const verb = { kana, verbClass };
  const input = { dict: jp, kana, ruby: jp, verbClass };
  const base = { after, cost, verb, lemma };
  const put = (tag: string, form: FormName, change: (t: string) => string = (t) => t) => {
    const s = conjugateVerb(input, form);
    const fix = (t: string) => (kana === 'ある' && form === 'nai' ? 'ない' : t);
    add(change(fix(s.kana)), { ...base, tag });
    if (jp !== kana) add(change(fix(s.dict)), { ...base, tag });
  };
  const politeStem = (t: string) => (POLITE_GODAN.has(kana) ? t.replace(/り$/, 'い') : t);
  const nai = (end: string) => (t: string) => t.slice(0, -2) + end;

  put('V:dict', 'dict');
  put('V:te', 'te');
  put('V:ta', 'ta');
  put('V:tara', 'ta', (t) => `${t}ら`);
  put('V:tari', 'ta', (t) => `${t}り`);
  put('V:nai', 'nai');
  put('V:naide', 'nai', (t) => `${t}で`);
  put('V:nakute', 'nai', nai('なくて'));
  put('V:nakatta', 'nai', nai('なかった'));
  put('V:nakereba', 'nai', nai('なければ'));
  put('V:nakereba', 'nai', nai('なくちゃ'));
  put('V:naitara', 'nai', nai('なかったら'));
  put('V:zuni', 'nai', (t) => (verbClass === 'suru' ? `${t.slice(0, -3)}せずに` : `${t.slice(0, -2)}ずに`));
  put('V:ba', 'ba');
  put('V:vol', 'volitional');
  put('V:stem', 'masuStem', (t) => politeStem(t));
  for (const [end, tag] of [['ます', 'pol'], ['ません', 'pol'], ['ました', 'polpast'], ['ませんでした', 'polpast'], ['ましょう', 'mashou'], ['まして', 'te']]) {
    put(`V:${tag}`, 'masuStem', (t) => politeStem(t) + end);
  }
  put('V:imp', 'dict', (t) => `${t}な`);
  if (verbClass === 'ichidan') put('V:imp', 'dict', (t) => `${t.slice(0, -1)}ろ`);
  if (verbClass === 'godan') put('V:imp', 'ba', (t) => t.slice(0, -1));
  if (derive && !['ある', 'できる', 'いける'].includes(kana)) {
    if (verbClass !== 'suru' && !POLITE_GODAN.has(kana)) {
      // お待ちください, お読みになります, お持ちします
      const stem = conjugateVerb(input, 'masuStem');
      for (const s of new Set([stem.kana, stem.dict])) {
        if (s.length > 1) add(`お${s}`, { tag: 'N:okeigo', lemma: kana, after: AFTER.noun, cost: 3 });
      }
    }
    for (const kind of ['potential', 'passive', 'causative', 'causativePassive'] as const) {
      const s = conjugateVerb(input, kind);
      addVerb(s.dict, s.kana, after, cost + 0.3, false, 'ichidan', kana);
      tagDerived(s, kind);
      if (kind === 'causativePassive' && verbClass === 'godan' && !kana.endsWith('す')) {
        const long = (t: string) => t.replace(/される$/, 'せられる');
        addVerb(long(s.dict), long(s.kana), after, cost + 0.3, false, 'ichidan', kana);
        tagDerived({ dict: long(s.dict), kana: long(s.kana) }, kind);
      }
    }
    addWrongForms(input, after, verb);
  }
}

/** Potential, passive and so on by the stem of the derived verb; the rules ask for them. */
const derived = new Map<string, Set<string>>();
function tagDerived(s: { dict: string; kana: string }, kind: string) {
  for (const text of [s.dict, s.kana]) {
    const stem = katakanaToHiragana(text.slice(0, -1));
    derived.set(stem, (derived.get(stem) ?? new Set()).add(kind));
  }
}

/** Which derived verb a form belongs to: 読めます → potential. */
export function derivedKinds(surface: string): string[] {
  for (let end = surface.length; end > 1; end -= 1) {
    const kinds = derived.get(surface.slice(0, end));
    if (kinds) return [...kinds];
  }
  return [];
}

const TE_ENDINGS = ['って', 'んで', 'いて', 'いで', 'て'];

function addWrongForms(input: { dict: string; kana: string; ruby: string; verbClass: VerbClass }, after: RegExp, verb: Form['verb']) {
  const { verbClass, kana } = input;
  const right = (form: FormName) => conjugateVerb(input, form).kana;
  const wrong = (surface: string, tag: string, form: FormName, name: string, end = '') => {
    if (surface === right(form) + end) return;
    add(surface, { tag, lemma: kana, after, cost: 9, verb, right: right(form) + end, wrongDe: `Die ${name} von ${kana} heißt ${right(form)}${end}.` });
  };
  const stem = kana.slice(0, -1);
  const masu = right('masuStem');
  if (verbClass === 'ichidan' || verbClass === 'godan') {
    for (const end of verbClass === 'ichidan' ? ['って', 'んで'] : TE_ENDINGS) {
      wrong(stem + end, 'V:te', 'te', 'て-Form');
      wrong(stem + end.replace('て', 'た').replace('で', 'だ'), 'V:ta', 'ta', 'た-Form');
    }
    if (verbClass === 'godan') {
      wrong(`${masu}て`, 'V:te', 'te', 'て-Form');
      wrong(`${masu}た`, 'V:ta', 'ta', 'た-Form');
      wrong(`${masu}ない`, 'V:nai', 'nai', 'ない-Form');
    } else {
      wrong(`${stem}らない`, 'V:nai', 'nai', 'ない-Form');
      wrong(`${stem}ります`, 'V:pol', 'masuStem', 'ます-Form', 'ます');
      wrong(`${stem}りました`, 'V:polpast', 'masuStem', 'ます-Form', 'ました');
    }
  }
  wrong(`${kana}ない`, 'V:nai', 'nai', 'ない-Form');
  wrong(`${right('nai')}て`, 'V:naide', 'nai', 'Form „ohne zu“', 'で');
  wrong(`${kana}て`, 'V:te', 'te', 'て-Form');
  wrong(`${kana}ます`, 'V:pol', 'masuStem', 'ます-Form', 'ます');
}

function addAdjective(jp: string, kana: string, after: RegExp, cost = 2) {
  const word = { jp, kana };
  const isGood = kana === 'いい' || kana === 'かっこいい';
  const cut = (t: string) => (isGood ? t.replace(/いい$/, 'よ') : t.slice(0, -1));
  const put = (tag: string, end: string) => addBoth(word, { tag, after, cost }, (t) => cut(t) + end);
  addBoth(word, { tag: 'A:i', after, cost });
  put('A:ku', 'く');
  put('A:kute', 'くて');
  put('A:nai', 'くない');
  put('A:katta', 'かった');
  put('A:nakatta', 'くなかった');
  put('A:kunakute', 'くなくて');
  put('A:ba', 'ければ');
  put('A:tara', 'かったら');
  put('A:tari', 'かったり');
  put('A:polneg', 'くありません');
  put('A:polneg', 'くありませんでした');
  put('A:stem', '');
  if (isGood || kana === 'ない') add(`${cut(kana)}さそう`, { tag: 'NA:sou', lemma: kana, after, cost });
  const right = (end: string) => cut(kana) + end;
  const wrong = (surface: string, tag: string, end: string, what: string) =>
    add(surface, { tag, lemma: kana, after, cost: 9, right: right(end), wrongDe: `${what} von ${kana} heißt ${right(end)}.` });
  if (kana === 'ない') return;
  wrong(`${kana}くない`, 'A:nai', 'くない', 'Die Verneinung');
  wrong(`${kana}かった`, 'A:katta', 'かった', 'Die Vergangenheit');
  wrong(`${kana}だったら`, 'A:tara', 'かったら', 'Die たら-Form');
  wrong(`${kana}くて`, 'A:kute', 'くて', 'Die て-Form');
  if (isGood) {
    wrong('いくない', 'A:nai', 'くない', 'Die Verneinung');
    wrong('いかった', 'A:katta', 'かった', 'Die Vergangenheit');
  }
}

function addNoun(jp: string, kana: string, tag?: string) {
  // Need a certain verb form in front, see addGrammarWords.
  if (['前', '前に', '後', '後で', 'あと', 'あとで'].includes(jp)) return;
  const word = { jp, kana };
  // Single kana such as め (目) hide in every other word.
  const cost = kana.length === 1 ? 5 : 2;
  const put = (t: string, after: RegExp) => {
    const full = { tag: t, lemma: katakanaToHiragana(kana), after };
    add(kana, { ...full, cost });
    if (jp !== kana) add(jp, { ...full, cost: 2 });
  };
  if (tag) {
    put(tag, tag === 'ADV' ? AFTER.adverb : tag === 'C' ? /^(?:BOS|C$)/ : AFTER.noun);
    return;
  }
  if (CONJUNCTIONS.has(jp)) put('C', /^(?:BOS|C$)/);
  if (ADNOMINAL.has(jp)) put('ADN', AFTER.noun);
  if (ADVERBS.has(jp)) put('ADV', AFTER.adverb);
  if (NA.has(jp)) put('NA', AFTER.noun);
  if (TIME.has(jp)) put('N:time', AFTER.noun);
  if (PERSON.has(jp)) put('N:person', AFTER.noun);
  if (NUMBER.has(jp)) put('N:num', AFTER.noun);
  if (PLACE.has(jp)) put('N:place', AFTER.noun);
  if (ANIMAL.has(jp)) put('N:animal', AFTER.noun);
  if (![CONJUNCTIONS, ADNOMINAL, ADVERBS, NA, TIME, PERSON, NUMBER, PLACE, ANIMAL].some((set) => set.has(jp))) {
    addBoth(word, { tag: 'N:thing', after: AFTER.noun, cost });
  }
}

const TE_FORMS = 'V:te$';
export const STEM_ONLY = /^V:stem/;

/** Joints between words that learners often get wrong. */
function addWrongJoints() {
  const wrong = (surface: string, tag: string, after: RegExp, right: string, wrongDe: string, cost = 6) =>
    add(surface, { tag, lemma: right, after, cost, right, wrongDe });
  const nominal = re(NOMINAL);
  for (const [word, tag] of [['でしょう', 'COP:deshou'], ['かもしれません', 'V:pol'], ['かもしれない', 'V:nai'], ['かどうか', 'P:か'], ['なら', 'COP:ba'], ['みたい', 'NA:mitai'], ['らしい', 'A:i']]) {
    wrong(`だ${word}`, tag, nominal, word, `Vor ${word} steht kein だ.`);
  }
  for (const word of ['のに', 'ので']) {
    wrong(`だ${word}`, 'C', nominal, `な${word}`, `Nach Nomen und な-Adjektiven heißt es な${word}.`);
    wrong(word, 'C', re('NA'), `な${word}`, `Nach Nomen und な-Adjektiven heißt es な${word}.`, 1);
  }
  wrong('だはず', 'N:formal', nominal, 'のはず', 'Vor はず steht nach einem Nomen の, nach einem な-Adjektiv な.');
  wrong('だから', 'C', re('A:', 'V:'), 'から', 'Nach Verben und い-Adjektiven steht から ohne だ.');
  wrong('し', 'C', nominal, 'だし', 'Nach Nomen und な-Adjektiven heißt es だし.');
  wrong('そう', 'NA:hearsay', re('N:(?:thing|time|person)'), 'だそう', 'Nach einem Nomen heißt es だそうです.');
  wrong('よう', 'NA:you', re('N:(?:thing|time|person)'), 'のよう', 'Zwischen Nomen und よう steht の.');
  for (const particle of ['は', 'が']) wrong(`${particle}も`, 'P:も', nominal, 'も', `も ersetzt ${particle}, beide zusammen gehen nicht.`);
}

function addGrammarWords() {
  const put = (surfaces: string, tag: string, after: RegExp, cost = 1) => {
    for (const s of surfaces.split(' ')) add(s, { tag, lemma: s, after, cost });
  };
  // Particles
  const P = 'P:(?:から|まで|だけ|など|とか|について|の$|nom)';
  put('は', 'P:は', re(NOMINAL, P, 'P:(?:に|で|と|へ|より)$', TE_FORMS, 'A:kute', 'V:nakute', 'A:ku$'));
  put('が', 'P:が', re(NOMINAL, P, 'P:(?:と|か)$'));
  put('を', 'P:を', re(NOMINAL, P, 'P:(?:か|と)$'));
  put('に', 'P:に', re(NOMINAL, P, 'V:stem', 'P:(?:か|と)$'));
  put('へ', 'P:へ', re('N:', 'P:(?:まで|の$|か)'));
  put('で', 'P:で', re(NOMINAL, P, 'P:か$'));
  put('で', 'COP:de', re(NOMINAL, 'P:(?:の$|nom)'));
  put('も', 'P:も', re(NOMINAL, P, 'P:(?:に|で|と|へ|より)$', TE_FORMS, 'A:kute', 'A:kunakute', 'V:nakute', 'COP:de$', 'A:ku$', 'V:tari'));
  put('や', 'P:や', re('N:'));
  put('と', 'P:と', re(NOMINAL, P, PLAIN, POLITE, 'COP:da', 'V:vol', 'V:imp', 'P:(?:か|よ|ね)$', 'ADV'));
  put('の', 'P:の', re('N:', 'P:(?:から|まで|だけ|など|とか|について|へ|と|で|か)$', 'ADV', 'NA'));
  put('の', 'P:nom', re(PLAIN, 'COP:na'));
  put('から まで', 'P:から', re(NOMINAL, 'P:(?:の$|nom)'));
  put('まで', 'P:まで', re('V:dict'));
  put('から', 'P:から', re(TE_FORMS));
  put('までに', 'P:までに', re('N:', 'V:dict'));
  put('から', 'C', re(PLAIN, POLITE, 'COP:da', 'A:polneg'));
  put('ので', 'C', re(PLAIN, POLITE, 'COP:na', 'A:polneg'));
  put('のに', 'C', re(PLAIN, POLITE, 'COP:na', 'A:polneg'));
  put('が けど けれど けれども', 'C', re(PLAIN, POLITE, 'COP:da', 'A:polneg'));
  put('し', 'C', re(PLAIN, POLITE, 'COP:da', 'A:polneg'));
  put('だけ しか など ぐらい くらい ごろ ずつ ばかり', 'P:だけ', re(NOMINAL, 'P:(?:に|で|から|と)$', PLAIN, 'COP:na'));
  put('より ほど', 'P:より', re(NOMINAL, PLAIN, P, 'COP:na', 'P:(?:に|で)$'));
  put('について にとって として', 'P:について', re('N:', 'P:nom'));
  put('か', 'P:か', re(PLAIN, POLITE, NOMINAL, P, 'ADV', 'V:vol', 'A:polneg', 'ADN'));
  put('かどうか', 'P:か', re(PLAIN, POLITE, NOMINAL, P, 'A:polneg'));
  put('よ ね よね わ な なあ', 'P:よ', re(PLAIN, POLITE, 'COP:da', 'V:vol', 'A:polneg', 'V:imp', 'P:よ', NOMINAL, 'P:か$'), 2);
  put('とか', 'P:とか', re('N:', PLAIN));
  put('って', 'P:と', re('N:', PLAIN, 'COP:da'), 4);

  // Copula and what behaves like it
  put('です', 'COP:desu', re('A:(?:i|nai|katta|nakatta)$', 'COP:(?:janai|janakatta)', 'V:(?:nai|nakatta)$', 'P:(?:か|に|で)$', 'ADV', 'C$', AFTER.nominal.source.slice(4, -1), 'P:(?:の$|nom)'));
  put('でした', 'COP:deshita', re(NOMINAL, P, 'ADV'));
  put('だ', 'COP:da', re(NOMINAL, P, 'ADV', 'C$'));
  put('だった', 'COP:datta', re(NOMINAL, P, 'ADV'));
  for (const de of ['じゃ', 'では']) {
    put(`${de}ない`, 'COP:janai', re(NOMINAL, P));
    put(`${de}なかった`, 'COP:janakatta', re(NOMINAL, P));
    put(`${de}ありません ${de}ありませんでした`, 'COP:polneg', re(NOMINAL, P));
    put(`${de}なくて`, 'COP:de', re(NOMINAL, P));
  }
  put('な', 'COP:na', re('NA', 'N:thing', 'N:time', 'N:person'));
  put('なら ならば', 'COP:ba', re(NOMINAL, P, PLAIN));
  put('だったら', 'COP:tara', re(NOMINAL, P));
  put('だったり', 'COP:tara', re(NOMINAL));
  put('でしょう だろう だろうと', 'COP:deshou', AFTER.guess);
  put('かもしれません', 'V:pol', AFTER.guess);
  put('かもしれない', 'V:nai', AFTER.guess);
  put('んです のです', 'COP:desu', re(PLAIN, 'COP:na'));
  put('んだ のだ', 'COP:da', re(PLAIN, 'COP:na'));
  put('みたい', 'NA:mitai', AFTER.guess);
  addAdjective('らしい', 'らしい', AFTER.guess, 1);
  put('よう', 'NA:you', re(PLAIN, 'P:の$', 'COP:na', 'ADN'));
  put('そう', 'NA:hearsay', re(PLAIN, 'COP:da'));
  put('そう', 'NA:sou', re('V:stem', 'A:stem', 'NA'));

  // After the ます stem
  addAdjective('たい', 'たい', STEM_ONLY, 1);
  addAdjective('やすい', 'やすい', STEM_ONLY, 1);
  addAdjective('にくい', 'にくい', STEM_ONLY, 1);
  addVerb('たがる', 'たがる', STEM_ONLY, 1, false);
  addVerb('がる', 'がる', /^A:stem/, 1, false);
  addVerb('すぎる', 'すぎる', /^(?:V:stem|A:stem|NA)/, 1, false);
  for (const [v, cls] of [['始める', 'はじめる'], ['続ける', 'つづける'], ['終える', 'おえる'], ['終わる', 'おわる'], ['出す', 'だす']]) addVerb(v, cls, STEM_ONLY, 1.5, false);
  put('ながら', 'V:nagara', STEM_ONLY);
  put('かた 方', 'N:thing', STEM_ONLY);
  put('なさい', 'V:imp', STEM_ONLY);
  put('さ', 'N:thing', /^(?:A:stem|NA)/);

  // Set phrases
  put('ください 下さい', 'V:pol', re('V:(?:te|naide)$', 'P:(?:を|だけ)', 'N:(?:num|okeigo)', 'BOS'));
  put('いただけませんか いただけますか いただけない もらえない くれない くださいませんか もらえませんか もらえますか', 'V:polask', re(TE_FORMS));
  addVerb('いる', 'いる', re(LINKED), 1.5);
  addVerb('居る', 'おる', re(LINKED), 2.5, false);
  addVerb('る', 'る', re(TE_FORMS), 2, false, 'ichidan', 'いる');
  add('だ', { tag: 'V:ta', lemma: 'いる', after: /^$/, cost: 9 });
  addVerb('する', 'する', re(LINKED, 'N:okeigo', 'A:ku'), 1.5);
  addVerb('致す', 'いたす', re(LINKED, 'N:okeigo'), 2, false);
  put('ございます', 'V:pol', re(LINKED));
  put('にちがいない', 'A:i', AFTER.guess);

  // Nouns that turn the clause before them into a statement
  for (const [jp, kana] of [['事', 'こと'], ['', 'つもり'], ['', 'はず'], ['所', 'ところ'], ['為', 'ため'], ['場合', 'ばあい'], ['方', 'ほう'], ['予定', 'よてい'], ['物', 'もの'], ['', 'うち']]) {
    for (const s of [jp, kana]) add(s, { tag: 'N:formal', lemma: kana, after: AFTER.noun, cost: 1.5 });
  }
  for (const s of ['時', 'とき', '間', 'あいだ', '頃', 'ころ', 'まま']) add(s, { tag: 'N:when', lemma: s, after: AFTER.noun, cost: 1.5 });
  for (const s of ['前', 'まえ']) add(s, { tag: 'N:mae', lemma: 'まえ', after: re('V:dict$', 'P:の$', 'BOS', 'N:(?:time|num)', 'P:', 'C$'), cost: 1.5 });
  for (const s of ['後', 'あと']) add(s, { tag: 'N:ato', lemma: 'あと', after: re('V:ta$', 'P:の$', 'BOS', 'P:', 'N:(?:time|num)', 'C$'), cost: 1.5 });
  addWrongJoints();
  put('さん ちゃん くん 君 様 さま たち', 'N:person', /^N:person/);
  put('家 屋 屋さん', 'N:place', /^N:thing/, 4);
}

const DIGITS = ['いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう'];

function addNumbers() {
  const time = (s: string) => add(s, { tag: 'N:time', lemma: s, after: AFTER.noun, cost: 2 });
  const count = (s: string) => add(s, { tag: 'N:num', lemma: s, after: re('N:', 'P:', LINKED, PLAIN), cost: 2 });
  for (const h of ['いち', 'に', 'さん', 'よ', 'ご', 'ろく', 'しち', 'なな', 'はち', 'く', 'じゅう', 'じゅういち', 'じゅうに', 'なん']) {
    time(`${h}じ`);
    time(`${h}じはん`);
    count(`${h}じかん`);
  }
  for (const m of ['いち', 'に', 'さん', 'し', 'ご', 'ろく', 'しち', 'はち', 'く', 'じゅう', 'じゅういち', 'じゅうに']) time(`${m}がつ`);
  for (const c of ['まい', 'だい', 'ばん', 'えん', 'ねん', 'ど', 'かい', 'にん', 'じゅう', 'ひゃく', 'じゅっぷん', 'キロ', 'しゅうかん']) {
    for (const d of [...DIGITS, 'なん', 'よ', 'く']) count(d + c);
  }
  for (const s of `いっぽん にほん さんぼん よんほん ごほん ろっぽん ななほん はっぽん じゅっぽん いっぴき にひき さんびき よんひき ごひき いっさつ にさつ さんさつ よんさつ ごさつ いっぱい にはい さんばい
    よんはい ごはい いっこ にこ さんこ よんこ ごこ いっかい さんかい いっぷん ごふん じっぷん じゅっぷん にじゅっぷん さんじゅっぷん いっさい にさい いっかげつ にかげつ さんかげつ ひとつ ふたつ みっつ よっつ いつつ
    じゅっキロ ひゃくえん せんえん いちまんえん さんびゃくえん いっしゅうかん はたち にねん さんねん いちねん いちど にど`.trim().split(/\s+/)) count(s);
  // つくえのうえに・ほん is far more common than 二本 without a particle.
  lexicon.get('にほん')?.forEach((f) => { if (f.tag === 'N:num') f.cost = 3.5; });
  for (const s of ['かん', '間']) add(s, { tag: 'N:time', lemma: 'かん', after: /^N:(?:time|num)/, cost: 2 });
}

let ready = false;

function build() {
  if (ready) return;
  ready = true;
  for (const [jp, kana] of EXTRA_VERBS) addVerb(jp, kana, AFTER.predicate);
  for (const [jp, kana, tag] of EXTRA) addNoun(jp, kana, tag === 'CONJ' ? 'C' : tag);
  for (const { jp, reading } of [...FULL_VOCAB_LIST, ...GENERATOR_EXTRA_VOCAB]) {
    const word = jp.replace(/^〜/, '');
    const kana = reading.replace(/^〜/, '');
    if (jp.startsWith('〜') || ['する', 'いる', 'つもり', 'はず', 'まま', 'なさる', '事', '為', '予定', '下さい', '方', '時', '場合', '間', '所', '程'].includes(word)) {
      if (word === 'なさる') addVerb(word, kana, AFTER.predicate);
      if (word !== '予定' && word !== '間') continue;
    }
    if (word === '後' || word === '前') {
      addNoun(word, kana);
      continue;
    }
    if (HIRAGANA_END.test(word) && !NO_VERB.has(word)) addVerb(word, kana, AFTER.predicate, word === '申す' ? 3.5 : 2);
    else if (word.endsWith('い') && !NO_ADJECTIVE.has(word)) addAdjective(word, kana, word === 'ない' ? re(LINKED) : AFTER.adjective);
    else addNoun(word, kana);
  }
  addNoun('予定', 'よてい', 'N:formal');
  addAdjective('ほしい', 'ほしい', re(LINKED), 2);
  addAdjective('良い', 'よい', AFTER.adjective, 2);
  addGrammarWords();
  addNumbers();
}

export function formsAt(text: string, start: number): { end: number; form: Form }[] {
  build();
  const found: { end: number; form: Form }[] = [];
  for (let end = Math.min(text.length, start + longest); end > start; end -= 1) {
    for (const form of lexicon.get(text.slice(start, end)) ?? []) found.push({ end, form });
  }
  const digits = text.slice(start).match(/^[0-9一二三四五六七八九十百千万何]+(時半|時間|時|分|月|日|年|週間|か月|ヶ月|個|枚|本|匹|冊|台|杯|人|円|回|階|歳|度|番|キロ)?/);
  if (digits && digits[1]) {
    const isTime = /^(時半|時|月|日|年|分)$/.test(digits[1]);
    found.push({ end: start + digits[0].length, form: { tag: isTime ? 'N:time' : 'N:num', lemma: digits[0], after: /^/, cost: 2 } });
  }
  return found;
}
