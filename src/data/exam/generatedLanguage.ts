import { EXERCISES } from '..';
import { JlptLevel } from '../../types/grammar';
import { createRandom, seedFrom, shuffle } from '../../utils/random';
import { rubyToKana, stripRuby } from '../../utils/rubyParser';
import { GENERATOR_BANK, parseGeneratorSentence } from '../../utils/sentenceGenerator';
import { wordMeaningsBySegment } from '../../utils/vocabHints';
import { VOCAB_DICTIONARY } from '../vocabBank';
import { ExamQuestion, kanjiTopic } from './examTypes';

/**
 * Exam questions derived from the checked sentences of the generator bank. Only the choices are
 * built by rule, and each rule lists forms that are wrong in every sentence of its grammar point.
 */

// ---------------------------------------------------------------- verb forms in ruby notation

type Form = 'dict' | 'stem' | 'te' | 'ta' | 'nai' | 'masu' | 'mashita' | 'mashou';

const GODAN: Record<string, [a: string, i: string, te: string]> = {
  う: ['わ', 'い', 'って'],
  く: ['か', 'き', 'いて'],
  ぐ: ['が', 'ぎ', 'いで'],
  す: ['さ', 'し', 'して'],
  つ: ['た', 'ち', 'って'],
  ぬ: ['な', 'に', 'んで'],
  ぶ: ['ば', 'び', 'んで'],
  む: ['ま', 'み', 'んで'],
  る: ['ら', 'り', 'って'],
};
/** Verbs on -iru/-eru that are conjugated like 取る. */
const GODAN_RU = /^(帰|走|入|切|知|要|座|乗|作|撮|曲|取|触|始ま|閉ま|止ま|送|降|分か|かぶ|頑張|な|あ|治|や)る$/;

export function verbForm(ruby: string, form: Form): string {
  const plain = stripRuby(ruby);
  let nai: string;
  let stem: string;
  let te: string;
  if (plain === '来る') {
    stem = '来[き]';
    nai = '来[こ]ない';
    te = '来[き]て';
  } else if (plain.endsWith('する')) {
    const noun = ruby.slice(0, -2);
    stem = `${noun}し`;
    nai = `${noun}しない`;
    te = `${noun}して`;
  } else {
    const cut = ruby.slice(0, -1);
    const kana = rubyToKana(ruby);
    const ichidan = plain.endsWith('る') && !GODAN_RU.test(plain) && /[いきしちにひみりぎじびえけせてねへめれげぜでべ]る$/.test(kana);
    const [a, i, godanTe] = GODAN[plain.slice(-1)];
    stem = ichidan ? cut : cut + i;
    nai = `${ichidan ? cut : cut + a}ない`;
    te = ichidan ? `${cut}て` : plain === '行く' ? `${cut}って` : cut + godanTe;
  }
  const forms: Record<Form, string> = {
    dict: ruby,
    stem,
    te,
    ta: te.replace(/て$/, 'た').replace(/で$/, 'だ'),
    nai,
    masu: `${stem}ます`,
    mashita: `${stem}ました`,
    mashou: `${stem}ましょう`,
  };
  return forms[form];
}

// ---------------------------------------------------------------- grammar form

/** Verb forms that never fit into the gap of the grammar point. */
const WRONG_VERB_FORMS: Record<string, Form[]> = {
  'n5-masu-past': ['masu', 'mashou', 'te'],
  'n5-te-form': ['dict', 'ta', 'masu'],
  'n5-te-kudasai': ['dict', 'ta', 'stem'],
  'n5-te-mo-ii': ['dict', 'ta', 'stem'],
  'n5-te-wa-ikenai': ['dict', 'ta', 'stem'],
  'n5-te-iru': ['dict', 'ta', 'stem'],
  'n5-ni-iku': ['te', 'dict', 'ta'],
  'n5-nai-de-kudasai': ['dict', 'ta', 'stem'],
  'n5-mae-ato': ['dict', 'ta', 'te', 'stem'],
  'n5-tai': ['dict', 'ta', 'te'],
  'n5-tsumori': ['te', 'stem', 'masu'],
  'n5-ta-koto-ga-aru': ['te', 'stem', 'masu'],
  'n5-koto-ga-dekiru': ['te', 'ta', 'stem'],
  'n5-hou-ga-ii': ['te', 'stem', 'masu'],
  'n5-noun-modifier': ['te', 'stem', 'masu'],
  'n4-potential': ['masu', 'mashita', 'mashou'],
  'n4-te-miru': ['dict', 'ta', 'stem'],
  'n4-ageru-morau-kureru': ['dict', 'ta', 'stem'],
  'n4-volitional': ['te', 'stem', 'masu'],
  'n4-te-oku': ['dict', 'ta', 'stem'],
  'n4-nakereba-naranai': ['nai', 'dict', 'stem'],
  'n4-nakute-mo-ii': ['nai', 'dict', 'stem'],
  'n4-te-itadakemasen-ka': ['dict', 'ta', 'stem'],
  'n4-te-aru': ['dict', 'ta', 'stem'],
  'n4-tokoro': ['te', 'stem', 'masu'],
  'n4-bakari': ['stem', 'masu', 'nai'],
  'n4-to-conditional': ['te', 'ta', 'stem'],
  'n4-te-shimau': ['dict', 'ta', 'stem'],
  'n4-you-ni-naru': ['te', 'stem', 'ta'],
  'n4-you-ni-suru': ['te', 'stem', 'ta'],
  'n4-you-ni-purpose': ['te', 'stem', 'mashou'],
  'n4-passive': ['masu', 'mashita', 'mashou'],
  'n4-causative': ['dict', 'ta', 'stem'],
  'n4-tara-dou': ['dict', 'ta', 'stem'],
};

/** Verbs whose sentence would also be right with one of the wrong forms. */
const EXCEPT: Record<string, string[]> = {
  'n4-potential': ['来る'],
  'n4-passive': ['建てる', '笑う'],
  'n4-ku-suru': ['車'],
};

/** Fixed gaps: answer → choices that are wrong in all sentences of the point. */
const WRONG_WORDS: Record<string, Record<string, string>> = {
  'n5-no-possession': { の: 'が|を|に' },
  'n5-ko-so-a-do': { この: 'これ|ここ|それ' },
  'n5-wo-e': { を: 'が|に|で', へ: 'を|が|で' },
  'n5-arimasu-imasu': { あります: 'います|します|なります', います: 'あります|します|なります' },
  'n5-ni-de': { で: 'に|が|と', に: 'で|を|と' },
  'n5-kara-made': { まで: 'から|が|と' },
  'n5-suki-kirai': { が: 'を|に|で' },
  'n5-ga-but': { が: 'まで|より|など' },
  'n5-kara': { から: 'まで|より|しか' },
  'n5-dake-shika': { だけ: 'しか|より|までに', しか: 'までに|より|のが' },
  'n5-no-ga-verb': { のが: 'のを|のに|を' },
  'n5-yori-no-hou': { より: 'まで|から|だけ' },
  'n5-ichiban': { '一番[いちばん]': 'より|あまり|だけ' },
  'n5-toki': { とき: 'までに|より|だけ' },
  'n5-hoshii': { ほしい: 'ほしがる|ほしく|ほしさ' },
  'n5-wo-kudasai': { ください: 'なります|ほしいです|あります' },
  'n5-counters': {
    '二枚[にまい]': '二本[にほん]|二匹[にひき]|二台[にだい]',
    '三匹[さんびき]': '三枚[さんまい]|三冊[さんさつ]|三台[さんだい]',
    '五冊[ごさつ]': '五匹[ごひき]|五台[ごだい]|五人[ごにん]',
    '二台[にだい]': '二匹[にひき]|二枚[にまい]|二冊[にさつ]',
    '三本[さんぼん]': '三枚[さんまい]|三匹[さんびき]|三台[さんだい]',
    '二人[ふたり]': '二匹[にひき]|二台[にだい]|二本[にほん]',
    '三回[さんかい]': '三枚[さんまい]|三人[さんにん]|三台[さんだい]',
  },
  'n5-amari-zenzen': { あまり: 'ちょうど|だんだん|もっと', '全然[ぜんぜん]': 'ちょうど|だんだん|もっと' },
  'n5-mou-mada': { もう: 'まだ|あまり|ぜんぜん', まだ: 'ちょうど|いちばん|だんだん' },
  'n4-nara': { なら: 'までに|より|しか' },
  'n4-koto-ni-suru': { ことにしました: 'ことをしました|ことがしました|ものにしました' },
  'n4-koto-ni-naru': { ことになりました: 'ことがなりました|ことをなりました|ものになりました' },
  'n4-tame-ni': { ために: 'ことに|ほどに|ままに' },
  'n4-hazu': { はず: 'そうに|までに|ながら' },
  'n4-ka-dou-ka': { かどうか: 'どうか|だれか|ながら' },
  'n4-question-ka': {
    どこ: 'なに|だれ|いつ',
    いつ: 'なに|だれ|どれ',
    '誰[だれ]': 'なに|いつ|どこ',
    どうして: 'だれ|なに|どれ',
  },
  'n4-made-ni': { までに: 'まで|ほど|だけに' },
  'n4-aida': { '間[あいだ]に': 'ながら|まで|より', '間[あいだ]': 'ながら|までに|より' },
  'n4-baai': { '場合[ばあい]は': 'までに|よりも|ながら' },
  'n4-ni-tsuite': { について: 'にとって|によると|しか' },
  'n4-ga-suru': { がします: 'をします|でします|へします' },
  'n4-jidoushi-tadoushi': {
    '開[あ]きました': '開[あ]けました|開[あ]けます|開[あ]けませんでした',
    '開[あ]けました': '開[あ]きました|開[あ]きます|開[あ]きませんでした',
    '閉[し]まりました': '閉[し]めました|閉[し]めます|閉[し]めませんでした',
    つけました: 'つきました|つきます|つきませんでした',
    '始[はじ]まりました': '始[はじ]めました|始[はじ]めます|始[はじ]めませんでした',
    '落[お]ちました': '落[お]としました|落[お]とします|落[お]としませんでした',
    '止[と]めました': '止[と]まりました|止[と]まります|止[と]まりませんでした',
  },
  'n4-sonkeigo': {
    '召[め]し上[あ]がります': 'いただきます|まいります|いたします',
    いらっしゃいます: 'まいります|うかがいます|おります',
  },
  'n4-kenjougo': {
    まいります: 'いらっしゃいます|なさいます|くださいます',
    '申[もう]します': 'おっしゃいます|なさいます|くださいます',
  },
  'n4-kudasaru-itadaku': {
    いただきました: 'くださいました|くれました|なさいました',
    '差[さ]し上[あ]げました': 'くださいました|くれました|なさいました',
  },
};

const isIAdjective = (base: string) => base.endsWith('い') && !/(きれい|嫌\[きら\]い)$/.test(base);

/** Endings that go onto an adjective, a noun or a verb stem. */
function wrongEndings(pointId: string, base: string, answer: string): string[] | null {
  const adjective = isIAdjective(base);
  const cut = base.slice(0, -1);
  const verb = !adjective && /[うくぐすつぬぶむる]$/.test(base);
  switch (pointId) {
    case 'n5-adj-i-na':
      return base === 'いい'
        ? ['いくない', 'いいじゃない', 'よいない']
        : adjective ? [`${base}ない`, `${base}じゃない`, `${cut}くじゃない`] : [`${base}くない`, `${base}ない`, `${base}にない`];
    case 'n5-naru':
      if (base === 'いい') return ['いく', 'いいに', 'よくて'];
      return adjective ? [base, `${base}に`, `${cut}くて`] : [`${base}く`, `${base}で`, `${base}な`];
    case 'n5-plain-to-omou':
    case 'n4-to-iu':
    case 'n4-sou-hearsay':
      if (verb) return [verbForm(base, 'te'), verbForm(base, 'stem'), verbForm(base, 'mashou')];
      return adjective ? [`${base}だ`, `${cut}くて`, `${cut}く`] : [`${base}な`, `${base}で`, `${base}に`];
    case 'n5-tari-tari':
      return [verbForm(base, 'te'), verbForm(base, 'ta'), verbForm(base, 'dict')];
    case 'n4-node':
    case 'n4-noni': {
      const ending = pointId === 'n4-node' ? 'ので' : 'のに';
      if (verb) return null;
      return adjective
        ? [`${base}な${ending}`, `${cut}く${ending}`, `${base}だ${ending}`]
        : [`${base}${ending}`, `${base}だ${ending}`, `${base}で${ending}`];
    }
    case 'n4-sugiru': {
      const ending = answer.slice(answer.lastIndexOf('すぎ'));
      return verb
        ? [`${base}${ending}`, `${verbForm(base, 'te')}${ending}`, `${verbForm(base, 'ta')}${ending}`]
        : [`${base}${ending}`, `${cut}く${ending}`, `${cut}くて${ending}`];
    }
    case 'n4-ku-suru':
      return adjective
        ? [`${base}しました`, `${base}にしました`, `${cut}くてしました`]
        : [`${base}くしました`, `${base}でしました`, `${base}なしました`];
    case 'n4-ba':
    case 'n4-ba-hodo':
      if (base === 'いい') return ['いければ', 'いいければ', 'いいば'];
      return adjective
        ? [`${base}ば`, `${base}ければ`, `${base}なれば`]
        : pointId === 'n4-ba' ? [base, verbForm(base, 'ta'), verbForm(base, 'masu')] : [verbForm(base, 'te'), verbForm(base, 'ta'), verbForm(base, 'stem')];
    case 'n4-tara':
      if (base === 'いい') return ['いかったら', 'いいたら', 'よいたら'];
      if (adjective) return [`${base}たら`, `${cut}くたら`, `${cut}くったら`];
      return verb ? [base, verbForm(base, 'ta'), verbForm(base, 'masu')] : null;
    case 'n4-temo':
      if (adjective) return [`${base}ても`, `${cut}かっても`, `${base}くても`];
      return verb ? [base, verbForm(base, 'ta'), verbForm(base, 'masu')] : null;
    case 'n4-nagara':
      return (['dict', 'te', 'ta'] as Form[]).map((f) => `${verbForm(base, f)}ながら`);
    case 'n4-mama':
      return (['dict', 'te', 'stem'] as Form[]).map((f) => `${verbForm(base, f)}まま`);
    case 'n4-yasui-nikui':
      return (['dict', 'te', 'ta'] as Form[]).map((f) => `${verbForm(base, f)}${answer.slice(-3)}`);
    case 'n4-o-kudasai':
      return (['dict', 'te', 'ta'] as Form[]).map((f) => `お${verbForm(base, f)}`);
    case 'n4-you-ni-mitai-ni':
      return [`${base}のほどに`, `${base}のらしく`, `${base}のままに`];
    case 'n4-sonkeigo': {
      if (!answer.startsWith('お')) return null;
      const stem = answer.replace(/になります$/, '');
      return [`${stem}します`, `${stem}いたします`, `${stem}まいります`];
    }
    case 'n4-kenjougo': {
      if (!answer.startsWith('お')) return null;
      const stem = answer.replace(/します$/, '');
      return [`${stem}になります`, `${stem}くださいます`, `${stem}なさいます`];
    }
    default:
      return null;
  }
}

/** Two questions about the same sentence would give each other away. */
const sentenceTopic = (sentence: string) => `s:${stripRuby(sentence)}`;

const levelOf = (grammarId: string): JlptLevel => (grammarId.startsWith('n5') ? 'N5' : 'N4');

function buildGrammarQuestions(): ExamQuestion[] {
  const result: ExamQuestion[] = [];
  for (const [pointId, point] of Object.entries(GENERATOR_BANK)) {
    point.sentences.forEach((sentence, i) => {
      const { before, after, answers } = parseGeneratorSentence(sentence.jp);
      const answer = answers[0].replace(/[。、]$/, '');
      const punctuation = answers[0].slice(answer.length);
      const cue = (sentence.base ?? '').replace(/ \(.*\)$/, '');
      // Where the cue is the ます-form, the gap itself holds the dictionary form.
      const base = cue.endsWith('ます') ? answer : cue;
      if (EXCEPT[pointId]?.includes(stripRuby(base))) return;
      const wrong =
        WRONG_WORDS[pointId]?.[answer]?.split('|') ??
        (WRONG_VERB_FORMS[pointId] ? WRONG_VERB_FORMS[pointId].map((f) => verbForm(base, f)) : null) ??
        wrongEndings(pointId, base, answer);
      if (!wrong) return;
      const choices = [answer, ...wrong.filter((w) => w !== answer)].slice(0, 4);
      if (new Set(choices.map(stripRuby)).size < 4) return;
      const id = `gen-${pointId}-${i + 1}`;
      result.push({
        id,
        level: levelOf(pointId),
        part: 'grammarForm',
        groupId: id,
        prompt: `${before}（　）${punctuation}${after}`,
        topics: [pointId, sentenceTopic(`${before}${answers[0]}${after}`)],
        choices,
        explanationDe: `${sentence.de} → ${point.hint}`,
      });
    });
  }
  return result;
}

// ---------------------------------------------------------------- sentence order

const STARTS_WITH_PARTICLE = /^(は|が|を|に|へ|で|と|も|の|や|か|よ|ね|な|だけ|しか|まで|から|より|など|なら|ので|のに|のが|ほど|です|ます)/;
const ENDS_PHRASE = /(は|が|を|に|へ|で|と|も|まで|から|より|など|しか|だけ)$/;
const TIME_OR_ADVERB = /^(今日|昨日|明日|今|今晩|今朝|昨夜|毎日|毎朝|毎晩|毎月|来週|来月|来年|先週|先月|去年|もう|まだ|すぐ|早く|ゆっくり|やっと|ずっと|だんだん|一緒に|少し|全部|あまり|全然|もっと|とても|一番|ちょっと|たった今|今から)$/;

/**
 * Every order of the tiles that could pass as natural. Japanese moves whole phrases freely before
 * the predicate, so the check is wide on purpose: it only decides where the star may stand.
 */
function possibleOrders(tiles: string[]): string[][] {
  const phrases: { tiles: string[]; movesFar: boolean; clause: number }[] = [];
  let clause = 0;
  tiles.forEach((tile, i) => {
    const previous = tiles[i - 1] ?? '';
    const next = tiles[i + 1] ?? '';
    const adverb = TIME_OR_ADVERB.test(tile);
    const bound =
      i > 0 && !adverb && (STARTS_WITH_PARTICLE.test(tile) || (!ENDS_PHRASE.test(previous) && !previous.endsWith('、') && !TIME_OR_ADVERB.test(previous)));
    if (bound) phrases[phrases.length - 1].tiles.push(tile);
    else phrases.push({ tiles: [tile], movesFar: false, clause });
    const phrase = phrases[phrases.length - 1];
    phrase.movesFar = /は$/.test(tile) || (adverb && (TIME_OR_ADVERB.test(next) || !STARTS_WITH_PARTICLE.test(next)));
    if (tile.endsWith('、')) clause += 1;
  });
  const predicate = phrases.pop()!;
  const orders: string[][] = [];
  const walk = (rest: typeof phrases, done: typeof phrases) => {
    if (rest.length === 0) orders.push([...done, predicate].flatMap((p) => p.tiles));
    rest.forEach((phrase, i) => {
      const last = done.filter((p) => !p.movesFar).at(-1);
      if (!phrase.movesFar && last && last.clause > phrase.clause) return;
      walk([...rest.slice(0, i), ...rest.slice(i + 1)], [...done, phrase]);
    });
  };
  walk(phrases, []);
  return orders;
}

function buildOrderQuestions(): ExamQuestion[] {
  const result: ExamQuestion[] = [];
  const seen = new Set<string>();
  const add = (id: string, grammarId: string, tokens: string[], de: string) => {
    const end = tokens[tokens.length - 1].match(/[。？]$/)?.[0] ?? '';
    const tiles = tokens.map((t) => t.replace(/[。？]$/, ''));
    const full = stripRuby(tiles.join(''));
    if (tiles.length < 4 || tiles.length > 6 || seen.has(full)) return;
    // The first tiles are given, so the four that have to be ordered end the sentence.
    const given = tiles.slice(0, -4);
    const asked = tiles.slice(-4);
    if (new Set(asked.map(stripRuby)).size < 4 || !end) return;
    // りんごを五つ and りんご五つを are both right.
    if (asked.some((t) => /^[二三四五]つ|^三枚/.test(stripRuby(t)))) return;
    const plain = asked.map(stripRuby);
    const orders = possibleOrders(plain);
    // The star stands where all orders agree; the last place would be too easy.
    const fixed = [2, 1, 0].filter((p) => orders.every((o) => o[p] === plain[p]));
    if (fixed.length === 0) return;
    const star = fixed[result.length % Math.min(2, fixed.length)];
    seen.add(full);
    const blanks = asked.map((_, p) => (p === star ? '＿★＿' : '＿＿＿')).join(' ');
    result.push({
      id: `gen-order-${id}`,
      level: levelOf(grammarId),
      part: 'sentenceOrder',
      groupId: `gen-order-${id}`,
      prompt: `${given.join('')} ${blanks}${end}`.trim(),
      topics: [grammarId, sentenceTopic(tokens.join(''))],
      choices: [asked[star], ...asked.filter((_, p) => p !== star)],
      explanationDe: `${tiles.join('')}${end} = ${de}`,
    });
  };
  for (const [pointId, point] of Object.entries(GENERATOR_BANK)) {
    point.sentences.forEach((s, i) => add(`${pointId}-${i + 1}`, pointId, parseGeneratorSentence(s.jp).tokens, s.de));
  }
  for (const ex of EXERCISES) {
    if (ex.type === 'puzzle') add(ex.id, ex.grammarId, ex.tokens, ex.promptDe);
  }
  return result;
}

// ---------------------------------------------------------------- kanji

/** Kanji that are easily mixed up; each group works in both directions. */
const LOOKALIKES = (
  '人入八|大太犬天|木本体休|日目白百自|土士上|末未来米|千干牛午|今会合|右左石古|水氷永|火炎光|力刀万方|手毛|山出|川州三|田男思|' +
  '見貝具買|雨雪電雷|車東軍|学字宇|先生洗|時持待特|間問聞開閉門|語話読説試|行往待|食飯飲館|書事画昼|金全会|円同内|校枚村林|' +
  '新親近|高京|安女妻|友反左|父交|母毎海|兄元見|弟第|姉妹始|家室屋|道通週近|駅験|前則|後役|週過道|朝明|夜液|晩勉|花化|茶菜|' +
  '魚黒|鳥島|早草|町打|店広|銀根|病痛|院完|医区|者著都|薬楽|服報|色絵|赤走|青晴|音暗|歌歩|作昨|使便|住注主|急悪|意音|' +
  '教数|習羽|強弱|重動働|軽経|運連|送返|起赴|走足|止正|立位|旅族|発登|曜濯|月用|年午|何向|名各|外多|少小|広広店|長表|短知|暑者|' +
  '寒実|悪悲|正止|考老|質買|問門|題顔|英映|映英|写与|真具|紙組|借昔|貸貨|売読|着看|開関|料科|理里|建健|終紙|始治|計討|借惜|切初'
).split('|');

/** The vowel that is written long after a kana: こ + う, せ + い. */
const O_ROW = /[おこそとのほもよろごぞどぼぽょうくすつぬふむゆるぐずづぶぷゅ]/;
const VOICE = 'かがきぎくぐけげこごさざしじすずせぜそぞただちぢつづてでとどはばひびふぶへべほぼ';

/** Readings that sound close to the right one: long vowels, small っ and voiced sounds. */
export function similarReadings(reading: string): string[] {
  const result = new Set<string>();
  for (let i = 0; i < reading.length; i += 1) {
    const kana = reading[i];
    const next = reading[i + 1] ?? '';
    const before = reading.slice(0, i);
    const after = reading.slice(i + 1);
    if (kana === 'う' && i > 0 && O_ROW.test(reading[i - 1])) result.add(before + after);
    else if (O_ROW.test(kana) && next !== 'う' && !/[ゃゅょっ]/.test(next) && !/[うくすつぬふむゆる]/.test(kana)) result.add(`${before}${kana}う${after}`);
    if (kana === 'っ') result.add(before + after);
    else if (i > 0 && /[かきくけこさしすせそたちつてと]/.test(kana) && !/[っん]/.test(reading[i - 1])) result.add(`${before}っ${kana}${after}`);
    const at = VOICE.indexOf(kana);
    if (at >= 0 && reading[i - 1] !== 'っ') result.add(before + VOICE[at % 2 === 0 ? at + 1 : at - 1] + after);
  }
  // Nobody hears a doubled す or a long vowel right before another one.
  for (const r of result) if (/っ[さしすせそ]|う[うお]|おう(お|さか)/.test(r)) result.delete(r);
  result.delete(reading);
  return [...result].filter((r) => r.length > 1 && !/[ぢづ]/.test(r));
}

const validReadings = new Map<string, Set<string>>();
for (const word of VOCAB_DICTIONARY) {
  validReadings.set(word.jp, (validReadings.get(word.jp) ?? new Set()).add(word.reading));
}

/** A number changes with its counter, and 私 or 明日 have several accepted readings. */
const SKIP_KANJI = /[一二三四五六七八九十百千万]|^(私|明日|何|日本|彼|今日|昨日|誰|人|方|田中|家|他|君|昨夜|一昨日|夕べ)$/;

function buildKanjiQuestions(): ExamQuestion[] {
  const result: ExamQuestion[] = [];
  const uses = new Map<string, number>();
  for (const [pointId, point] of Object.entries(GENERATOR_BANK)) {
    point.sentences.forEach((s) => {
      const { tokens, full } = parseGeneratorSentence(s.jp);
      for (const token of tokens) {
        const match = token.match(/^([\u4e00-\u9faf々]+)\[([^\]]+)\]([ぁ-ん]*)/);
        if (!match || full.split(match[0]).length !== 2) continue;
        const [, kanji, reading, kana] = match;
        const word = wordMeaningsBySegment(token).get(0);
        if (!word || SKIP_KANJI.test(kanji) || !word.jp.startsWith(kanji)) continue;
        // Nouns are asked without the particle behind them, い-adjectives and verbs with their ending.
        if (word.jp !== kanji && !/([うくぐすつぬぶむい]|[^す]る)$/.test(word.jp)) continue;
        const okurigana = word.jp === kanji ? '' : kana.replace(/(です)?か?$/, '');
        if (okurigana.length > 5) continue;
        const entry = VOCAB_DICTIONARY.find((v) => v.jp === word.jp);
        // 話[はな]して belongs to 話す, not to the noun 話[はなし].
        if (!entry || entry.level !== levelOf(pointId) || (word.jp === kanji && entry.reading !== reading)) continue;
        // At most three sentences per word keep the pool varied.
        const nr = (uses.get(word.jp) ?? 0) + 1;
        if (nr > 3) continue;
        const target = kanji + okurigana;
        const correct = reading + okurigana;
        const known = validReadings.get(word.jp);
        const readings = similarReadings(reading)
          .map((r) => r + okurigana)
          .filter((r) => r !== correct && !known?.has(r));
        const spellings = [...kanji].flatMap((c, i) =>
          LOOKALIKES.filter((g) => g.includes(c)).flatMap((g) =>
            [...g].filter((x) => x !== c).map((x) => [...kanji].map((k, j) => (j === i ? x : k)).join('') + okurigana),
          ),
        );
        const spellingChoices = [...new Set(spellings)].filter((x) => !VOCAB_DICTIONARY.some((v) => v.jp === x && v.reading === correct));
        const marked = `${kanji}[${reading}]${okurigana}`;
        const explanationDe = `${word.jp === kanji ? `${kanji}[${reading}]` : entry.ruby} = ${word.de}.`;
        const [before, after] = full.split(marked);
        if (before === undefined || after === undefined) continue;
        uses.set(word.jp, nr);
        const add = (part: 'kanjiReading' | 'orthography', prompt: string, right: string, wrong: string[]) => {
          if (wrong.length < 3) return;
          const id = `gen-${part}-${word.jp}-${nr}`;
          const random = createRandom(seedFrom(id));
          result.push({
            id,
            level: levelOf(pointId),
            part,
            groupId: id,
            prompt: `${before}{${prompt}}${after}`,
            topics: [kanjiTopic(target), sentenceTopic(full)],
            choices: [right, ...shuffle(wrong, random).slice(0, 3)],
            plainChoices: true,
            explanationDe,
          });
        };
        add('kanjiReading', target, correct, readings);
        add('orthography', correct, target, spellingChoices);
      }
    });
  }
  return result;
}

export const generatedLanguage = (): ExamQuestion[] => [
  ...buildGrammarQuestions(),
  ...buildOrderQuestions(),
  ...buildKanjiQuestions(),
];

