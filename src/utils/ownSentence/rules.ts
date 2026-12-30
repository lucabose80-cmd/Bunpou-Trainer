import { derivedKinds, formsAt, Form } from './lexicon';
import { Parsed, Token } from './parser';
import { katakanaToHiragana } from '../romajiToKana';

/**
 * How each grammar point shows up in a sentence. One entry lists alternatives; an alternative is a chain of
 * neighbouring words, separated by spaces:
 *   V:te         tag of the word (prefix), also with dictionary form: V=いる,ある or V:te=いく
 *   ~potential   form derived from another verb
 *   ください      the word itself
 *   a|b          either of them
 *   !…           anything but this, also the end of the sentence
 *   *            any words in between
 *   $            end of the sentence
 */
const NEITHER_AUX = '!P:|V=いる,ある,みる,おく,しまう,いく,くる,くれる,もらう,あげる,くださる,いただく|A=ほしい|ください|V:polask|$';
const PLAIN_VERB = 'V:dict|V:nai|V:ta|V:nakatta';
const PAIRS =
  'V=あく,あける,しまる,しめる,つく,つける,きえる,けす,はじまる,はじめる,とまる,とめる,でる,だす,はいる,いれる,こわれる,こわす,おちる,おとす,きまる,きめる,かわる,かえる,あつまる,あつめる,つづく,つづける,なおる,なおす,おれる,おる,われる,わる,やける,やく,わく,わかす';
const QUESTION = 'だれ|誰|なに|なん|何|いつ|どこ|どれ|どの|どちら|どう|どうして|なぜ|いくら|いくつ|どんな|何時|なんじ';

export const SENTENCE_RULES: Record<string, string[]> = {
  'n5-desu-janai': ['COP:polneg', 'COP:janai', 'N:|NA COP:desu|COP:da'],
  'n5-ka-question': ['か $'],
  'n5-no-possession': ['N: の N:|NA'],
  'n5-mo': ['も'],
  'n5-ko-so-a-do': ['これ|それ|あれ|どれ|この|その|あの|どの|ここ|そこ|あそこ|どこ|こちら|そちら|あちら|どちら|こんな|そんな|あんな|どんな'],
  'n5-wo-kudasai': ['を ください', 'を N:num|ADV ください'],
  'n5-wa-ga': ['は', 'P:が'],
  'n5-deshita': ['COP:deshita', 'COP:datta', 'COP:janakatta', 'COP:polneg'],
  'n5-ne-yo': ['ね|よ|よね $'],
  'n5-wo-e': ['を', 'へ', 'に V=いく,くる,かえる'],
  'n5-masu-past': ['V:pol', 'V:ta', 'V:nakatta'],
  'n5-masu-neg': ['V:neg', 'V:nai'],
  'n5-masen-ka': ['V:neg か', 'V:nai $'],
  'n5-mashou': ['V:mashou', 'V:vol'],
  'n5-arimasu-imasu': ['P:|N:num|ADV V=ある,いる'],
  'n5-ni-de': ['に', 'P:で', 'N:place COP:de'],
  'n5-to-ya': ['N: と|や N:'],
  'n5-counters': ['N:num'],
  'n5-kara-made': ['N: から|まで'],
  'n5-adj-i-na': ['A:nai', 'A:kute', 'A:kunakute', 'A:katta', 'A:nakatta', 'A:polneg', 'NA COP:janai|COP:janakatta|COP:polneg|COP:de|COP:na|COP:datta|COP:deshita'],
  'n5-suki-kirai': ['NA=すき,きらい,だいすき'],
  'n5-jouzu-heta': ['NA=じょうず,へた'],
  'n5-ga-but': ['C=が,けど,けれど,けれども'],
  'n5-amari-zenzen': ['ADV=あまり,ぜんぜん'],
  'n5-te-form': [`V:te ${NEITHER_AUX}`],
  'n5-te-kudasai': ['V:te ください'],
  'n5-te-mo-ii': ['V:te も A=いい,よい|NA=だいじょうぶ|V=かまう'],
  'n5-te-wa-ikenai': ['V:te は V=いける,なる|NA=だめ'],
  'n5-kara': ['C=から'],
  'n5-te-iru': ['V:te V=いる'],
  'n5-mou-mada': ['ADV=もう,まだ'],
  'n5-ni-iku': ['V:stem に V=いく,くる,かえる', 'V:stem に P: V=いく,くる,かえる', 'N:thing に V=いく,くる,かえる'],
  'n5-te-kara': ['V:te から'],
  'n5-dake-shika': ['だけ|しか'],
  'n5-nai-de-kudasai': ['V:naide ください'],
  'n5-no-ga-verb': ['P:nom が|は|を|も'],
  'n5-plain-to-omou': ['と V=おもう'],
  'n5-noun-modifier': [`${PLAIN_VERB} N:thing|N:person|N:place|N:animal|N:time`],
  'n5-yori-no-hou': ['より'],
  'n5-ichiban': ['ADV=いちばん'],
  'n5-mae-ato': ['V:dict|の N:mae', 'V:ta|の N:ato'],
  'n5-toki': ['とき|時'],
  'n5-n-desu': ['んです|のです|んだ|のだ'],
  'n5-hoshii': ['P: A=ほしい'],
  'n5-tai': ['V:stem A=たい'],
  'n5-tsumori': ['V:dict|V:nai つもり'],
  'n5-naru': ['A:ku|に V=なる'],
  'n5-tari-tari': ['V:tari|A:tari * V=する'],
  'n5-ta-koto-ga-aru': ['V:ta こと が|は|も V=ある'],
  'n5-koto-ga-dekiru': ['V:dict こと が|は|も V=できる'],
  'n5-hou-ga-ii': ['V:ta|V:nai ほう|方 が A=いい,よい'],
  'n5-deshou': ['COP:deshou'],
  'n4-potential': ['~potential', 'V=できる'],
  'n4-jidoushi-tadoushi': [`P: ${PAIRS}`],
  'n4-ku-suru': ['A:ku|に V=する'],
  'n4-shi': ['C=し'],
  'n4-sou-appearance': ['NA:sou'],
  'n4-te-miru': ['V:te V=みる'],
  'n4-nara': ['COP:ba'],
  'n4-ageru-morau-kureru': ['V=あげる,もらう,くれる'],
  'n4-kamoshirenai': ['かもしれません|かもしれない'],
  'n4-garu': ['V=がる,たがる'],
  'n4-volitional': ['V:vol'],
  'n4-te-oku': ['V:te V=おく'],
  'n4-te-iku-kuru': ['V:te V=いく,くる'],
  'n4-hajimeru-owaru': ['V:stem V=はじめる,つづける,おえる,おわる,だす'],
  'n4-kata': ['V:stem かた|方'],
  'n4-nakereba-naranai': ['V:nakereba V=なる,いける|NA=だめ'],
  'n4-nakute-mo-ii': ['V:nakute も A=いい,よい|NA=だいじょうぶ|V=かまう'],
  'n4-naide-nakute': ['V:naide !ください|A=ほしい', 'V:zuni', 'V:nakute !P:'],
  'n4-yotei-hitsuyou': ['V:dict|の 予定|よてい', '必要|ひつよう'],
  'n4-te-itadakemasen-ka': ['V:te V:polask'],
  'n4-to-iu': ['と V=いう'],
  'n4-ni-tsuite': ['について'],
  'n4-te-aru': ['V:te V=ある'],
  'n4-tokoro': ['V:dict|V:ta ところ|所 COP:|だ'],
  'n4-bakari': ['V:ta|V:te ばかり'],
  'n4-sou-hearsay': ['NA:hearsay'],
  'n4-tara': ['V:tara', 'A:tara', 'COP:tara', 'V:naitara'],
  'n4-tara-dou': ['V:tara どう|いかが|A=いい,よい'],
  'n4-to-conditional': ['V:dict|V:nai|A:i|COP:da と !V=おもう,いう,きく,かんがえる'],
  'n4-temo': ['V:te|V:nakute|A:kute|A:kunakute|COP:de も !A=いい,よい'],
  'n4-node': ['ので'],
  'n4-noni': ['のに'],
  'n4-te-shimau': ['V:te V=しまう'],
  'n4-nagara': ['V:nagara'],
  'n4-aida': ['間|あいだ'],
  'n4-made-ni': ['までに'],
  'n4-mama': ['まま'],
  'n4-yasui-nikui': ['V:stem A=やすい,にくい'],
  'n4-sugiru': ['V:stem|A:stem|NA V=すぎる'],
  'n4-toka-sa': ['とか', 'A:stem|NA さ', 'V:te A:katta=いい,よい'],
  'n4-ga-suru': ['が V=する'],
  'n4-mitai': ['NA:mitai'],
  'n4-you-ni-mitai-ni': ['NA:mitai|NA:you に|な'],
  'n4-ru-koto-ga-aru': ['V:dict|V:nai こと が|は|も V=ある'],
  'n4-koto-ni-suru': ['V:dict|V:nai こと に V=する'],
  'n4-koto-ni-naru': ['V:dict|V:nai こと に V=なる'],
  'n4-you-ni-naru': ['V:dict|V:nai NA:you に V=なる'],
  'n4-you-ni-suru': ['V:dict|V:nai NA:you に V=する'],
  'n4-tame-ni': ['V:dict|の ため|為 に'],
  'n4-you-ni-purpose': ['V:dict|V:nai NA:you に !V=なる,する'],
  'n4-hazu': ['はず'],
  'n4-hazu-ga-nai': ['はず が|は|も V=ある', 'はず が|は|も A:i=ない'],
  'n4-rashii-youda': ['A=らしい', 'NA:you'],
  'n4-ka-dou-ka': ['かどうか'],
  'n4-question-ka': [`${QUESTION} * か !$`, `${QUESTION} か !$`, 'どこか|いつか !$'],
  'n4-ba': ['V:ba', 'A:ba', 'V:nakereba'],
  'n4-baai': ['場合|ばあい'],
  'n4-ba-hodo': ['V:ba|A:ba V:dict|A:i ほど'],
  'n4-passive': ['~passive'],
  'n4-causative': ['~causative'],
  'n4-causative-passive': ['~causativePassive'],
  'n4-te-hoshii': ['V:te|V:naide A=ほしい'],
  'n4-nasai': ['なさい', 'V:imp'],
  'n4-sonkeigo': ['V=いらっしゃる,めしあがる,おっしゃる,なさる,ごらんになる,おいでになる,くださる', 'N:okeigo に V=なる'],
  'n4-kenjougo': ['V=まいる,いたす,うかがう,もうす,もうしあげる,いただく,はいけんする,おる', 'N:okeigo V=する,いたす'],
  'n4-o-kudasai': ['N:okeigo ください'],
  'n4-kudasaru-itadaku': ['V=くださる,いただく,さしあげる'],
};

/** Every way to read the word at this place; みます is 見る as well as part of てみる. */
function readings(text: string, tokens: Token[], index: number): (Form | Token)[] {
  const token = tokens[index];
  const prevTag = tokens[index - 1]?.tag ?? 'BOS';
  const end = token.start + token.text.length;
  return [token, ...formsAt(text, token.start).filter((f) => f.end === end && f.form.after.test(prevTag)).map((f) => f.form)];
}

function matchesPart(part: string, token: Token | undefined, forms: (Form | Token)[]): boolean {
  const atEnd = !token || token.tag === 'BOS';
  if (part === '$') return atEnd;
  if (atEnd) return false;
  if (part === 'V:neg') return token.tag.startsWith('V:pol') && /ません(でした)?$/.test(token.text);
  if (part.startsWith('~')) {
    return forms.some((f) => {
      const verb = 'form' in f ? f.form?.verb : 'verb' in f ? f.verb : undefined;
      return !!verb && verb.kana !== f.lemma && derivedKinds(katakanaToHiragana(verb.kana)).includes(part.slice(1));
    });
  }
  const match = part.match(/^([A-Z]+(?::[^=]*)?)(?:=(.+))?$/);
  if (!match) return katakanaToHiragana(token.text) === katakanaToHiragana(part);
  const [, tag, lemmas] = match;
  return forms.some((f) => f.tag.startsWith(tag) && (tag.includes(':') || f.tag.split(':')[0] === tag) && (!lemmas || lemmas.split(',').includes(f.lemma)));
}

function matchesAt(items: string[], tokens: Token[], alternatives: (Form | Token)[][], at: number): boolean {
  if (items.length === 0) return true;
  const [item, ...rest] = items;
  if (item === '*') {
    for (let i = at; i <= tokens.length; i += 1) if (matchesAt(rest, tokens, alternatives, i)) return true;
    return false;
  }
  const negated = item.startsWith('!');
  const parts = (negated ? item.slice(1) : item).split('|');
  const hit = parts.some((p) => matchesPart(p, tokens[at], alternatives[at] ?? []));
  return hit !== negated && matchesAt(rest, tokens, alternatives, at + 1);
}

export function usesRule(grammarId: string, { text, tokens }: Parsed): boolean {
  const key = katakanaToHiragana(text);
  const alternatives = tokens.map((_, i) => readings(key, tokens, i));
  return (SENTENCE_RULES[grammarId] ?? []).some((rule) => {
    const items = rule.split(' ');
    return tokens.some((_, i) => matchesAt(items, tokens, alternatives, i));
  });
}

/** Plain words of a rule, such as までに; they win where a sentence can be split in two ways. */
export function ruleWords(grammarId: string): Set<string> {
  return new Set((SENTENCE_RULES[grammarId] ?? []).flatMap((rule) => rule.split(/[ |,=]/)).filter((w) => /^[ぁ-ん]{2,}$/.test(w)));
}
