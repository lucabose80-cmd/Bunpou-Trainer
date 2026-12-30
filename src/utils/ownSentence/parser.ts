import { finalizeRomaji, katakanaToHiragana } from '../romajiToKana';
import { Form, formsAt } from './lexicon';

export interface Token {
  /** As typed. */
  text: string;
  /** Position in `Parsed.text`. */
  start: number;
  tag: string;
  lemma: string;
  form?: Form;
  /** The word does not fit the one before it. */
  clash?: boolean;
}

export interface Parsed {
  /** Input without spaces and commas, romaji turned into kana. */
  text: string;
  tokens: Token[];
}

const CLASH = 12;
const UNKNOWN_START = 10;
const UNKNOWN_CHAR = 3;
/** Words a sentence can end with. */
export const SENTENCE_END =
  /^(?:V:(?:dict|nai|ta|nakatta|pol|polpast|mashou|vol|imp|polask)$|A:(?:i|nai|katta|nakatta|polneg)$|COP:(?:desu|deshita|da|datta|janai|janakatta|polneg|deshou)|P:(?:か|よ)$|NA|BOS)/;

export function cleanSentence(input: string): string {
  return finalizeRomaji(input.trim().normalize('NFKC'))
    .replace(/[\s、,・「」『』()"“”„]+/g, '')
    .replace(/[.!?！？｡。]+/g, '。')
    .replace(/。$/, '');
}

interface Node {
  cost: number;
  token: Token;
  prev?: Node;
}

/**
 * Splits a sentence into the most plausible chain of known words; the rest becomes `UNK`.
 * Without spaces some have two readings (までに・ほん, まで・にほん); words in `prefer` win then.
 */
export function parseSentence(input: string, prefer?: ReadonlySet<string>): Parsed {
  const text = cleanSentence(input);
  const key = katakanaToHiragana(text);
  // Best way to reach a position, one per kind of word that ends there.
  const best: Map<string, Node>[] = Array.from({ length: text.length + 1 }, () => new Map());
  best[0].set('BOS', { cost: 0, token: { text: '', start: 0, tag: 'BOS', lemma: '' } });

  const reach = (end: number, id: string, node: Node) => {
    const old = best[end].get(id);
    if (!old || node.cost < old.cost) best[end].set(id, node);
  };

  for (let i = 0; i < text.length; i += 1) {
    if (best[i].size === 0) continue;
    const forms = formsAt(key, i);
    // Loanwords and names in katakana, and any name in front of さん.
    const katakana = text.slice(i).match(/^[ァ-ヶー]{2,}/);
    if (katakana && !/[ァ-ヶー]/.test(text[i - 1] ?? '')) {
      forms.push({ end: i + katakana[0].length, form: { tag: 'N:thing', lemma: katakana[0], after: /^/, cost: 6 } });
    }
    const name = key.slice(i).match(/^([ぁ-んー]{2,8}?|[\u4e00-\u9faf]{1,3})(?=さん)/);
    if (name) forms.push({ end: i + name[1].length, form: { tag: 'N:person', lemma: name[1], after: /^/, cost: 7 } });

    for (const node of best[i].values()) {
      const prevTag = node.token.tag;
      if (key[i] === '。') {
        const ends = SENTENCE_END.test(prevTag);
        reach(i + 1, 'BOS', {
          cost: node.cost + (ends ? 0 : CLASH),
          token: { text: '。', start: i, tag: 'BOS', lemma: '。', clash: !ends },
          prev: node,
        });
        continue;
      }
      for (const { end, form } of forms) {
        const fits = prevTag === 'UNK' || form.after.test(prevTag);
        const token: Token = { text: text.slice(i, end), start: i, tag: form.tag, lemma: form.lemma, form, clash: !fits };
        reach(end, `${form.tag}/${form.lemma}`, { cost: node.cost + form.cost + (fits ? 0 : CLASH) - (prefer?.has(key.slice(i, end)) ? 2 : 0), token, prev: node });
      }
      const isUnknown = prevTag === 'UNK';
      const start = isUnknown ? node.token.start : i;
      reach(i + 1, 'UNK', {
        cost: node.cost + UNKNOWN_CHAR + (isUnknown ? 0 : UNKNOWN_START),
        token: { text: text.slice(start, i + 1), start, tag: 'UNK', lemma: '' },
        prev: isUnknown ? node.prev : node,
      });
    }
  }

  const last = [...best[text.length].values()]
    .map((node) => ({ node, cost: node.cost + (SENTENCE_END.test(node.token.tag) ? 0 : 4) }))
    .sort((a, b) => a.cost - b.cost)[0];
  const tokens: Token[] = [];
  for (let node: Node | undefined = last?.node; node?.prev; node = node.prev) tokens.unshift(node.token);
  return { text, tokens };
}
