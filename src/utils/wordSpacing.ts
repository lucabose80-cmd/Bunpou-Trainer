/**
 * Puts spaces between words, as printed in the JLPT N5 and N4 ("わたしは 学校へ 行きます").
 * Rules instead of a dictionary: a missing space does no harm, a wrong one does.
 */

const SPACE = ' ';
const UNIT = /[\u4e00-\u9faf\u3400-\u4dbf々ヶ〆]+(?:\[[^\]]+\])?|[ァ-ヺー・]+|[A-Za-z0-9０-９:,.〜]+|（　*）|[\s\S]/g;
const KANJI = /^[\u4e00-\u9faf\u3400-\u4dbf々]/;
const KATAKANA_OR_LATIN = /^[ァ-ヺA-Za-z]/;
const NUMBER = /^[0-9０-９]/;
const HIRAGANA = /^[ぁ-ん]/;

/** Particles after a noun, longest first; です and its forms stay with the noun. */
const PARTICLE = new RegExp(
  '^(?:です|でした|でしょう|だった|だけ|じゃ|では|でも|には|にも(?!ら)|へは|とは|とも|からは|からも|までに|までは|からの|までの|への|との|での|ので|のに' +
    '|から(?!な)|まで|より|など|ごろ|ぐらい|くらい|しか(?!っ)|ばかり|について|によって|か[がをにはも]|か$|は|が|を|に|で(?!き[るまたなて])|と|も|へ|の|や)',
);
const COPULA = /^(?:です|でした|でしょう|だった|じゃ)/;
/** These can take another particle: 本などを, 三つだけが. */
const OPEN_PARTICLE = /^(?:など|だけ|ばかり|ぐらい|くらい|ごろ|まで|から)$/;
const DEMONSTRATIVE = /^[こそあど](?:の|んな)$/;
const SUFFIX = /^(?:さんたち|さん|ちゃん|くん|さま|たち)/;

/** Words usually written in hiragana. */
const WORDS = [
  ...'これ それ あれ どれ この その あの どの ここ そこ あそこ どこ こちら そちら あちら どちら こんな そんな どんな わたし だれ いつ いくら いくつ なに どう どうして どうやって'.split(' '),
  ...'どのくらい どのぐらい かかる かかり かかった うれしい うれしかった におい とても もうすぐ もう まだ もっと すぐ ちょっと たくさん あまり いちばん いっしょ いつも よく また ゆっくり はじめ はじめて ときどき ぜひ なかなか だんだん ずっと やっと きっと たぶん ほとんど みんな ほんとう いろいろ まっすぐ'.split(' '),
  ...'こと とき ところ もの あと まえ ため つもり はず ほう ほか うち まま'.split(' '),
  ...'ください くださいませんか いい よかった ほしい おいしい きれい ごはん かばん くつ ことば ひらがな りんご おじいさん おばあさん おじさん おばさん'.split(' '),
  ...'いる います いました いません いませんでした いて いた いない いなかった ある あります ありました ありません ありませんでした あって あった'.split(' '),
  ...'する します しました しません しませんでした しましょう しない して した したい しよう できる できます できました できません できて できた できない'.split(' '),
  ...'なる なります なりました なりません なって なった ならない みる みます みました みません みて みた みたい くる きます きました きて きた いく いきます いきました いって'.split(' '),
  ...'しまう しまいました しまいます しまった おく おきます おきました おいて おいた くれる くれます くれました くれません くれて くれた もらう もらいます もらいました もらえます もらえません もらって もらった あげる あげます あげました あげて あげた いただく いただきます いただけます いただけません'.split(' '),
  ...'なくした なくして なくしました なくなりました どうも ありがとう いけません いけない すみません しまって しまいまして'.split(' '),
].sort((a, b) => b.length - a.length);

/** Nouns and pronouns among them, after which a particle ends the word. */
const NOUNS = new Set(
  'これ それ あれ どれ ここ そこ あそこ どこ こちら そちら あちら どちら わたし だれ いつ いくら いくつ なに いちばん いっしょ はじめ みんな ほんとう こと とき ところ もの あと まえ ため つもり はず ほう ほか うち まま きれい ごはん かばん くつ ことば ひらがな りんご おじいさん おばあさん おじさん おばさん'.split(' '),
);
/** A word can only begin after one of these endings; elsewhere the letters belong to a longer word: 思い|ました. */
const BEFORE_WORD = /[はがをにでとものへやてくたいるうすつむぶぬならり）]$/;
/** Forms of する, いる, ある and くる are short and also occur as endings. */
const SHORT_VERB = /^(?:し|い[るまたて]|いない|あ[るりっ]|き|みま|みる|みて|みた$|でき|なり|なっ|なる|なら)/;
const BEFORE_SHORT_VERB = /[はがをにでともてくり）]$/;

/** Words of time stand on their own before the next noun: 今日 学校へ. */
const TIME = /^(?:今|今日|昨日|明日|今朝|今晩|今夜|今度|今年|今月|今週|先週|先月|来週|来月|来年|去年|昨年|毎日|毎朝|毎晩|毎週|毎年|毎月|朝|昼|夜|午前|午後|最近|将来|全然|一度|一日中|全部|少々|一番)$/;
/** Second parts of compounds such as 買い物, 使い方, 乗り換える. */
const COMPOUND = /^(?:物|方|場|手|口|所|合|出|込|換|替|始|終|直|過|会|屋|道|返|席|着)/;

const plain = (unit: string) => unit.replace(/\[[^\]]+\]/, '');

export function spaceWords(text: string): string {
  // `{…}` marks a word; the marks take no part in the rules.
  const raw = text.match(UNIT) ?? [];
  const units: string[] = [];
  const marks = new Map<number, string>();
  for (const unit of raw) {
    if (unit === '{' || unit === '}') marks.set(units.length, (marks.get(units.length) ?? '') + unit);
    else units.push(unit);
  }
  const breaks = new Set<number>();
  /** What the units before the current one end with. */
  let done = '';
  /** The last unit completes a word of the list, so the next one can begin anywhere. */
  let afterWord = false;
  /** The last unit can be followed by a particle. */
  let afterNoun = false;

  const kanaFrom = (at: number) => {
    let kana = '';
    for (let i = at; i < units.length && HIRAGANA.test(units[i]); i += 1) kana += units[i];
    return kana;
  };

  let i = 0;
  let wordStart = true;
  const startWord = (at: number) => {
    if (at > 0 && !wordStart) breaks.add(at);
  };
  const take = (count: number, noun: boolean, ended = false) => {
    for (let k = 0; k < count; k += 1) done += plain(units[i + k]);
    i += count;
    afterNoun = noun;
    afterWord = false;
    wordStart = false;
    if (ended && HIRAGANA_OR_WORD(units[i])) {
      breaks.add(i);
      wordStart = true;
    }
  };

  const canBegin = (word: string) => {
    if (wordStart || afterWord) return true;
    if (word.startsWith('でき')) return afterNoun || BEFORE_SHORT_VERB.test(done);
    const prev = units[i - 1];
    // 朝ごはん is one word.
    if (KANJI.test(prev)) return TIME.test(plain(prev)) && word !== 'ごはん';
    // 行きませんでした, not …で した.
    if (/^した/.test(word) && done.endsWith('で')) return false;
    return (SHORT_VERB.test(word) ? BEFORE_SHORT_VERB : BEFORE_WORD).test(done);
  };

  while (i < units.length) {
    const unit = units[i];
    if (marks.get(i)?.endsWith('{') && !/[おご]$/.test(done)) {
      startWord(i);
      wordStart = true;
    }
    if (KANJI.test(unit)) {
      const prev = units[i - 1] ?? '';
      const joined =
        /[0-9０-９]$/.test(prev) ||
        /^[停箱屋様]/.test(unit) ||
        prev === 'っ' ||
        (prev === 'し' && /^召/.test(units[i - 2] ?? '')) ||
        // 一か月
        (prev === 'か' && unit.startsWith('月')) ||
        (KANJI.test(prev) && !TIME.test(plain(prev))) ||
        (/^[おご]$/.test(prev) && (breaks.has(i - 1) || i === 1 || KANJI.test(units[i - 2] ?? '') || !HIRAGANA.test(units[i - 2] ?? ''))) ||
        (COMPOUND.test(unit) && isStem(units, i));
      if (!joined) startWord(i);
      take(1, true);
    } else if (KATAKANA_OR_LATIN.test(unit) || NUMBER.test(unit)) {
      const prev = units[i - 1] ?? '';
      if (HIRAGANA.test(prev) || (KANJI.test(prev) && TIME.test(plain(prev))) || prev.startsWith('（')) startWord(i);
      take(1, true);
    } else if (/^（　*）$/.test(unit)) {
      startWord(i);
      take(1, true);
    } else if (HIRAGANA.test(unit)) {
      const kana = kanaFrom(i);
      if (/^[おご]$/.test(unit) && kana.length === 1 && KANJI.test(units[i + 1] ?? '') && !KANJI.test(units[i - 1] ?? '')) {
        startWord(i);
        take(1, false);
        continue;
      }
      const word = WORDS.find((w) => kana.startsWith(w));
      const particle = afterNoun ? kana.match(PARTICLE)?.[0] : undefined;
      const suffix = afterNoun ? kana.match(SUFFIX)?.[0] : undefined;
      if (suffix) {
        take(suffix.length, true);
      } else if (particle && !isOkurigana(units[i - 1] ?? '', kana)) {
        const rest = kana.slice(particle.length);
        const more = OPEN_PARTICLE.test(particle) && PARTICLE.test(rest) && !WORDS.some((w) => rest.startsWith(w));
        const month = particle === 'か' && !!units[i + 1]?.startsWith('月');
        take(particle.length, more, !more && !month && !COPULA.test(particle) && !COPULA.test(rest));
      } else if (word && canBegin(word)) {
        startWord(i);
        take(word.length, NOUNS.has(word), DEMONSTRATIVE.test(word));
        afterWord = true;
      } else if (unit === 'を') {
        take(1, false, true);
      } else {
        take(1, false);
      }
    } else {
      // Punctuation and existing spaces separate words already.
      take(1, false);
      wordStart = true;
    }
  }

  let out = '';
  let inWord = false;
  /** Is only one short word in kana marked here? */
  const marksKanaWord = (from: number) => {
    const end = [...marks].find(([at, mark]) => at > from && mark.startsWith('}'))?.[0] ?? from;
    return end - from <= 8 && units.slice(from, end).every((unit) => HIRAGANA.test(unit));
  };
  for (let k = 0; k <= units.length; k += 1) {
    const mark = marks.get(k) ?? '';
    const closes = mark.startsWith('}') ? '}' : '';
    out += closes;
    if (closes) inWord = false;
    if (breaks.has(k) && !inWord) out += SPACE;
    // A single underlined word stays together.
    if (mark.endsWith('{')) inWord = marksKanaWord(k);
    out += mark.slice(closes.length) + (units[k] ?? '');
  }
  return out;
}

const HIRAGANA_OR_WORD = (unit: string | undefined) => !!unit && /^[ぁ-んァ-ヺ\u4e00-\u9faf0-9０-９A-Za-z（]/.test(unit);

/** 曲がる, 冷やす: the letters after the kanji belong to the verb. */
function isOkurigana(before: string, kana: string): boolean {
  return /^.っ/.test(kana) || (/^[上下曲広]/.test(before) && /^が[らりるれろっ]/.test(kana)) || (/^[冷増生]/.test(before) && /^や/.test(kana)) || /^[死]/.test(before);
}

/** Is there only the stem of a verb between this kanji and the one before? */
function isStem(units: string[], at: number): boolean {
  let i = at - 1;
  while (i >= 0 && HIRAGANA.test(units[i]) && at - i <= 3) i -= 1;
  const kana = units.slice(i + 1, at).join('');
  return i >= 0 && KANJI.test(units[i]) && /^(?:[いきしちみりびぎえけせてねべめれ]|[かがさざたらなばまわ]?[えけせてねべめれ])$/.test(kana) && kana !== 'て';
}
