import { STEM_ONLY, verbForm } from './lexicon';
import { cleanSentence, Parsed, parseSentence, SENTENCE_END, Token } from './parser';
import { ruleWords, usesRule } from './rules';

export interface SentenceIssue {
  /** The place in the sentence, as typed. */
  found: string;
  suggestion?: string;
  hintDe: string;
}

export interface SentenceCheck {
  /**
   * `correct`: rule used, no mistake found. `wrong`: a mistake the app is sure about.
   * `unsure`: rule used, but part of the sentence is unknown to the app.
   * `incomplete`: nothing to judge yet (rule or helper word missing, sentence not finished).
   */
  verdict: 'correct' | 'wrong' | 'unsure' | 'incomplete';
  messageDe?: string;
  /** The sentence is fine so far, but the grammar point was not found in it. */
  missesRule?: boolean;
  issues: SentenceIssue[];
  /** The sentence with all suggestions applied. */
  corrected?: string;
  /** Parts the app does not know. */
  unknown: string[];
}

interface Edit extends SentenceIssue {
  start: number;
  end: number;
  /** Text for that place; `undefined` if the app only knows that something is wrong. */
  replacement?: string;
}

const isVerb = (t?: Token) => !!t?.tag.startsWith('V:');
const isNoun = (t?: Token) => !!t && /^N:(thing|person|place|animal)$/.test(t.tag);
const tagIn = (t: Token | undefined, ...tags: string[]) => !!t && tags.includes(t.tag);
const isWord = (t: Token | undefined, ...lemmas: string[]) => !!t && lemmas.includes(t.lemma);
const isTeHelper = (t: Token) => tagIn(t, 'V:pol', 'V:polask') && /^(ください|下さい|いただけ|もらえ)/.test(t.text);

function edit(from: Token, to: Token, replacement: string | undefined, hintDe: string): Edit {
  const end = to.start + to.text.length;
  return { found: '', suggestion: replacement, hintDe, start: from.start, end, replacement };
}

const teOf = (t: Token) => t.form?.verb && verbForm(t.form.verb, 'te');
const stemOf = (t: Token) => t.form?.verb && verbForm(t.form.verb, 'masuStem');

/** Explains why a word cannot follow the one before it; null if the app cannot tell for sure. */
function explainClash(prev: Token, token: Token, before?: Token, next?: Token): Edit | null {
  const verb = isVerb(prev) ? prev.form?.verb : undefined;
  if (verb) {
    if (isVerb(token) && token.lemma === 'いる' && !/^[い居]/.test(token.text)) {
      return edit(prev, prev, stemOf(prev), `ます kommt an den ます-Stamm: ${stemOf(prev)}${token.text}.`);
    }
    if (tagIn(token, 'N:when') && token.text === 'まま' && prev.tag === 'V:dict') {
      return edit(prev, prev, verbForm(verb, 'ta'), `Vor まま steht die た-Form: ${verbForm(verb, 'ta')}.`);
    }
    if (isTeHelper(token) || (isVerb(token) && isWord(token, 'いる', 'みる', 'おく', 'しまう') && prev.tag !== 'V:stem')) {
      const te = teOf(prev);
      return edit(prev, prev, te, `Vor „${token.text}“ steht die て-Form: ${te}.`);
    }
    if (token.form && token.form.after.source === STEM_ONLY.source) {
      const stem = stemOf(prev);
      return edit(prev, prev, stem, `Vor „${token.text}“ steht der ます-Stamm: ${stem}.`);
    }
    if (token.tag === 'N:mae' && prev.tag === 'V:ta') {
      return edit(prev, prev, verb.kana, `Vor 前[まえ]に steht immer die Wörterbuchform: ${verb.kana}.`);
    }
    if (token.tag === 'N:ato' && prev.tag === 'V:dict') {
      const ta = verbForm(verb, 'ta');
      return edit(prev, prev, ta, `Vor あとで steht die た-Form: ${ta}.`);
    }
    if (token.tag === 'COP:desu' && token.text === 'です' && tagIn(prev, 'V:dict', 'V:ta')) {
      const polite = `${stemOf(prev)}${prev.tag === 'V:ta' ? 'ました' : 'ます'}`;
      return edit(prev, token, polite, `Nach einem Verb steht kein です. Höflich heißt es ${polite}.`);
    }
    if (tagIn(prev, 'V:pol', 'V:polpast') && (isNoun(token) || tagIn(token, 'N:formal', 'N:when')) && !/ません/.test(prev.text)) {
      const plain = prev.tag === 'V:pol' ? verb.kana : verbForm(verb, 'ta');
      return edit(prev, prev, plain, `Vor „${token.text}“ steht das Verb in der einfachen Form: ${plain}.`);
    }
  }
  if (prev.tag === 'A:i' && prev.form) {
    const cut = prev.text.replace(/いい$/, 'よい').slice(0, -1);
    if (tagIn(token, 'COP:janai', 'COP:polneg')) {
      const fixed = `${cut}く${token.text.replace(/^(じゃ|では)/, '')}`;
      return edit(prev, token, fixed, 'い-Adjektive verneint man mit くない.');
    }
    if (tagIn(token, 'COP:deshita', 'COP:datta')) {
      const fixed = `${cut}かった${token.tag === 'COP:deshita' ? 'です' : ''}`;
      return edit(prev, token, fixed, `Die Vergangenheit steckt bei い-Adjektiven im Adjektiv: ${fixed}.`);
    }
    if (token.tag === 'COP:da') return edit(prev, token, prev.text, 'Nach einem い-Adjektiv steht kein だ.');
    if (token.tag === 'COP:na') return edit(prev, token, prev.text, 'な steht nur nach な-Adjektiven.');
  }
  if (token.tag === 'P:の' && /^[AV]:/.test(prev.tag) && next && /^N:/.test(next.tag)) {
    return edit(token, token, '', 'Zwischen Adjektiv oder Verb und Nomen steht kein の.');
  }
  if (prev.tag === 'P:nom' && isNoun(token) && before && /^[AV]:/.test(before.tag)) {
    return edit(prev, prev, '', 'Zwischen Adjektiv oder Verb und Nomen steht kein の.');
  }
  if (/^P:[はがをに]$/.test(prev.tag) && isWord(token, 'ほう', 'つもり', 'はず', 'よてい') && token.tag === 'N:formal') {
    return edit(prev, prev, 'の', `Zwischen Nomen und ${token.text} steht の.`);
  }
  if (prev.tag === 'NA' && (isNoun(token) || tagIn(token, 'N:formal', 'N:when'))) {
    return edit(prev, prev, `${prev.text}な`, 'Zwischen な-Adjektiv und Nomen steht な.');
  }
  if (/^P:[はがを]$/.test(prev.tag) && /^P:[はがを]$/.test(token.tag)) {
    return edit(prev, token, undefined, 'は, が und を stehen nie direkt nebeneinander. Hier passt nur eine der Partikeln.');
  }
  if (isNoun(prev) && ((isVerb(token) && token.lemma !== 'する') || token.tag.startsWith('A:'))) {
    return edit(prev, token, undefined, `Zwischen „${prev.text}“ und „${token.text}“ fehlt eine Partikel, zum Beispiel を, が oder に.`);
  }
  return null;
}

const NEEDS_GA = ['ある', 'わかる', 'できる'];
const NEEDS_NI = ['のる', 'あう', 'すむ', 'つく'];
const TAKES_WO = ['たべる', 'のむ', 'よむ', 'かう', 'つくる', 'あらう', 'かく'];
/** Verbs without an object and their partner with one. */
const TRANSITIVE: Record<string, string> = {
  しまる: 'しめる', きえる: 'けす', はじまる: 'はじめる', とまる: 'とめる', こわれる: 'こわす', おちる: 'おとす', きまる: 'きめる', あつまる: 'あつめる', なおる: 'なおす',
};
/** な-adjectives that never take の in front of a noun. */
const ALWAYS_NA = ['すき', 'きらい', 'しずか', 'きれい', 'べんり', 'ゆうめい', 'しんせつ', 'かんたん', 'たいせつ', 'にぎやか', 'ひま', 'じょうず', 'へた'];
const HAPPENS_AT = ['たべる', 'のむ', 'よむ', 'はたらく', 'およぐ', 'あそぶ', 'べんきょうする', 'れんしゅうする', 'りょうりする', 'さんぽする', 'うんどうする', 'つくる', 'まつ'];

/** Mistakes in sentences whose words all fit together. */
function findMisuse(tokens: Token[]): Edit[] {
  const found: Edit[] = [];
  const isBase = (t: Token) => !t.form?.verb || t.form.verb.kana === t.lemma;
  tokens.forEach((token, i) => {
    const prev = tokens[i - 1];
    const noun = tokens[i - 2];
    const next = tokens[i + 1];
    if (!prev || !noun) return;
    const known = (noun.form?.cost ?? 9) < 6;
    const particle = (right: string, hintDe: string) => found.push(edit(prev, prev, right, hintDe));
    if (prev.tag === 'P:を') {
      if (isVerb(token) && isWord(token, ...NEEDS_GA) && isBase(token)) particle('が', `Bei ${token.lemma} steht が, nicht を.`);
      else if (tagIn(token, 'NA') && isWord(token, 'すき', 'きらい', 'だいすき', 'じょうず', 'へた')) particle('が', `Vor „${token.text}“ steht が, nicht を.`);
      else if (token.tag.startsWith('A:') && token.tag !== 'A:stem' && token.lemma === 'ほしい') particle('が', 'Vor ほしい steht が, nicht を.');
      else if (isVerb(token) && isWord(token, ...NEEDS_NI) && isBase(token)) particle('に', `Bei ${token.lemma} steht に, nicht を.`);
      else if (noun.tag === 'N:place' && isVerb(token) && (isWord(token, 'いく', 'くる') || (token.lemma === 'かえる' && token.form?.verb?.verbClass === 'godan')) && isBase(token)) {
        particle('へ', `Das Ziel einer Bewegung steht mit へ oder に, nicht mit を.`);
      }
    }
    if (known && noun.tag === 'N:thing' && /^P:[がに]$/.test(prev.tag) && isWord(token, ...TAKES_WO) && isBase(token) && /^V:(pol|polpast|dict|ta|nai|mashou|vol)$/.test(token.tag) && !isNoun(next)) {
      particle('を', `Das Objekt von ${token.lemma} steht mit を.`);
    }
    if (noun.tag === 'N:place' && tagIn(prev, 'P:で', 'COP:de') && isVerb(token) && isWord(token, 'ある', 'いる', 'すむ')) {
      particle('に', `Wo etwas ist oder jemand wohnt, steht に. で steht bei Handlungen.`);
    }
    if (isWord(noun, 'うえ', 'した', 'なか') && tagIn(prev, 'P:で', 'COP:de') && isNoun(token) && next?.tag === 'P:が' && isWord(tokens[i + 2], 'ある', 'いる')) {
      particle('に', 'Wo etwas ist, steht に. で steht bei Handlungen.');
    }
    if (noun.tag === 'N:place' && prev.tag === 'P:に') {
      const verb = tokens[i + 1]?.tag === 'P:を' && isNoun(token) ? tokens[i + 2] : token;
      if (verb && isVerb(verb) && isWord(verb, ...HAPPENS_AT) && isBase(verb) && verb.tag !== 'V:stem') {
        particle('で', 'Der Ort einer Handlung steht mit で. に steht beim Ziel und bei ある, いる.');
      }
    }
    if (prev.tag === 'P:が' && known) {
      if (/^N:(person|animal)$/.test(noun.tag) && token.lemma === 'ある' && isVerb(token)) {
        const right = token.text.replace(/^ありま/, 'いま').replace(/^ある$/, 'いる').replace(/^ない$/, 'いない');
        if (right !== token.text) found.push(edit(token, token, right, 'Bei Menschen und Tieren steht いる, nicht ある.'));
      }
      if (noun.tag === 'N:thing' && token.lemma === 'いる' && /^いま/.test(token.text)) {
        found.push(edit(token, token, token.text.replace(/^いま/, 'ありま'), 'Bei Dingen steht ある, nicht いる.'));
      }
    }
  });

  tokens.forEach((token, i) => {
    const prev = tokens[i - 1];
    const next = tokens[i + 1];
    if (!prev) return;
    const partner = prev.tag === 'P:を' && isVerb(token) && isBase(token) ? TRANSITIVE[token.lemma] : undefined;
    if (partner) found.push(edit(token, token, undefined, `Mit を steht das Verb mit Objekt: ${partner} statt ${token.lemma}.`));
    if (prev.tag === 'P:の' && isWord(tokens[i - 2], ...ALWAYS_NA) && tokens[i - 2].tag === 'NA' && /^N:/.test(token.tag)) {
      found.push(edit(prev, prev, 'な', 'Zwischen な-Adjektiv und Nomen steht な.'));
    }
    if (prev.tag === 'V:dict' && token.text === 'まま') {
      const ta = prev.form?.verb && verbForm(prev.form.verb, 'ta');
      found.push(edit(prev, prev, ta, `Vor まま steht die た-Form: ${ta}.`));
    }
    if (isWord(token, 'とき', 'あいだ', 'まま') && token.tag === 'N:when' && (isNoun(prev) || prev.tag === 'N:time')) {
      found.push(edit(prev, prev, `${prev.text}の`, `Zwischen Nomen und ${token.text} steht の.`));
    }
    if (prev.tag === 'V:stem' && /^(かた|方)$/.test(token.text) && tokens[i - 2]?.tag === 'P:を') {
      found.push(edit(tokens[i - 2], tokens[i - 2], 'の', `Vor 〜${token.text} steht の statt を.`));
    }
    if (prev.tag === 'COP:desu' && token.tag === 'P:と' && isWord(next, 'おもう')) {
      const isAdjective = tokens[i - 2]?.tag.startsWith('A:');
      found.push(edit(prev, prev, isAdjective ? '' : 'だ', 'Vor と思[おも]う steht die einfache Form, nicht です.'));
    }
    if (prev.tag === 'V:pol' && token.tag === 'P:と' && isWord(next, 'おもう') && prev.form?.verb && /ます$/.test(prev.text)) {
      found.push(edit(prev, prev, prev.form.verb.kana, 'Vor と思[おも]う steht die einfache Form, nicht ます.'));
    }
    if (isWord(token, 'あげる') && isVerb(token) && /^あげ/.test(token.text) && tokens.some((t, k) => isWord(t, 'わたし') && tokens[k + 1]?.tag === 'P:に')) {
      found.push(edit(token, token, token.text.replace(/^あげ/, 'くれ'), 'Gibt jemand mir etwas, heißt es くれる, nicht あげる.'));
    }
    if (/(まい|枚)$/.test(token.text) && token.tag === 'N:num' && tokens[i - 2]?.tag === 'N:animal') {
      found.push(edit(token, token, undefined, 'Kleine Tiere zählt man mit ひき, nicht mit まい.'));
    }
  });

  const isPast = (t: Token) => /^(V:(ta|polpast|nakatta|tara|tari)|A:(katta|nakatta)|COP:(deshita|datta|janakatta))/.test(t.tag) || /でした$/.test(t.text);
  const isPresent = (t: Token) => /^(V:(dict|pol|nai|mashou|vol)|A:(i|nai)|COP:(desu|da|polneg|deshou)|NA)/.test(t.tag) && !isPast(t);
  const time = (...lemmas: string[]) => tokens.find((t, i) => t.tag === 'N:time' && isWord(t, ...lemmas) && !/^P:(より|の|から|まで|だけ)/.test(tokens[i + 1]?.tag ?? ''));
  const past = time('きのう', 'せんしゅう', 'せんげつ', 'きょねん', 'おととい', 'さくや');
  const last = [...tokens].reverse().find((t) => isPast(t) || isPresent(t));
  if (past && last && !tokens.some(isPast) && tokens.some(isPresent)) {
    const plainVerb = last.form?.verb;
    const right = last.text.endsWith('ません') ? `${last.text}でした` : last.tag === 'V:pol' && /ます$/.test(last.text) ? last.text.replace(/ます$/, 'ました')
      : last.tag === 'V:dict' && plainVerb ? verbForm(plainVerb, 'ta') : undefined;
    found.push(edit(last, last, right, `„${past.text}“ liegt in der Vergangenheit, das Verb steht aber in der Gegenwart.`));
  }
  const future = time('あした', 'らいしゅう', 'らいげつ', 'らいねん', 'あさって');
  if (future && last && tokens.some(isPast) && !tokens.some(isPresent)) {
    found.push(edit(last, last, undefined, `„${future.text}“ liegt in der Zukunft, das Verb steht aber in der Vergangenheit.`));
  }
  const isNegative = tokens.some((t) => /な[いかくけ]|ません|ずに/.test(t.text) || isWord(t, 'きらい', 'へた', 'だめ', 'ちがう'));
  const negated = tokens.find((t) => isWord(t, 'あまり', 'ぜんぜん', 'しか') && /^(ADV|P:)/.test(t.tag));
  if (negated && last && !isNegative) {
    found.push(edit(last, last, undefined, `Zu „${negated.text}“ gehört eine Verneinung, zum Beispiel 〜ません oder 〜くないです.`));
  }
  return found;
}

function applyEdits(text: string, edits: Edit[]): string | undefined {
  if (edits.length === 0 || edits.some((e) => e.replacement === undefined)) return undefined;
  let result = '';
  let at = 0;
  for (const e of [...edits].sort((a, b) => a.start - b.start)) {
    if (e.start < at) return undefined;
    result += text.slice(at, e.start) + e.replacement;
    at = e.end;
  }
  return `${result}${text.slice(at)}。`.replace(/。。$/, '。');
}

/** Positions in the cleaned text that had a comma; a particle may be left out there. */
function commaPositions(input: string): Set<number> {
  const parts = input.split(/[、,]/);
  const positions = new Set<number>();
  let at = 0;
  for (const part of parts.slice(0, -1)) {
    at += cleanSentence(part).length;
    positions.add(at);
  }
  return positions;
}

export interface HelperWord {
  jp: string;
  /** Reading in hiragana. */
  reading: string;
  de: string;
}

function usesHelper({ text, tokens }: Parsed, { jp, reading }: HelperWord): boolean {
  const base = reading.replace(/する$/, '');
  return text.includes(jp) || tokens.some((t) => t.lemma === reading || t.lemma.replace(/する$/, '') === base || t.form?.verb?.kana === reading);
}

/** Checks a freely written sentence without a model answer: form of the words, particles, order and the rule. */
export function checkOwnSentence(input: string, grammarId: string, helpers: HelperWord[]): SentenceCheck {
  const incomplete = (messageDe: string): SentenceCheck => ({ verdict: 'incomplete', messageDe, issues: [], unknown: [] });
  let parsed = parseSentence(input);
  if (!parsed.text) return incomplete('Schreib erst einen Satz.');
  let hasRule = usesRule(grammarId, parsed);
  if (!hasRule) {
    const other = parseSentence(input, ruleWords(grammarId));
    if (usesRule(grammarId, other)) {
      parsed = other;
      hasRule = true;
    }
  }
  const { text, tokens } = parsed;

  const edits: Edit[] = [];
  const unknown = tokens.filter((t) => t.tag === 'UNK').map((t) => t.text);
  const commas = commaPositions(input);
  tokens.forEach((token, i) => {
    if (token.form?.right) edits.push(edit(token, token, token.form.right, token.form.wrongDe ?? ''));
    const prev = tokens[i - 1];
    if (!token.clash || !prev || token.tag === 'BOS' || commas.has(token.start)) return;
    // Next to an unknown word the split itself may be wrong.
    const isNearUnknown = [tokens[i - 2], prev, tokens[i + 1]].some((t) => t?.tag === 'UNK');
    const explained = isNearUnknown ? null : explainClash(prev, token, tokens[i - 2], tokens[i + 1]);
    if (explained) edits.push(explained);
    else unknown.push(`${prev.text}${token.text}`);
  });
  if (edits.length === 0 && unknown.length === 0) edits.push(...findMisuse(tokens));

  if (edits.length > 0) {
    const issues = edits.map(({ start, end, suggestion, hintDe }) => ({ found: text.slice(start, end), suggestion: suggestion || undefined, hintDe }));
    return { verdict: 'wrong', issues, corrected: unknown.length === 0 ? applyEdits(text, edits) : undefined, unknown };
  }
  const lastTag = tokens[tokens.length - 1]?.tag ?? '';
  const isOpen = lastTag !== 'UNK' && !SENTENCE_END.test(lastTag) && !/(どう|いかが|ありがとう)$/.test(text);
  if (isOpen) return incomplete('Der Satz ist noch nicht zu Ende. Am Schluss steht ein Verb, ein Adjektiv oder です.');
  if (!hasRule) {
    return { ...incomplete('Ich finde die Regel in deinem Satz nicht. Vergleiche ihre Form mit der Bildung unten.'), missesRule: true };
  }
  if (tokens.filter((t) => t.tag !== 'BOS').length < 3 && !/^(n5-(mashou|masu|masen|ka)|n4-(nasai|volitional))/.test(grammarId)) {
    return incomplete('Das ist noch sehr kurz. Bau einen ganzen Satz.');
  }
  if (helpers.length > 0 && !helpers.some((h) => usesHelper(parsed, h))) {
    return incomplete('Benutze mindestens eins der angegebenen Wörter.');
  }
  return { verdict: unknown.length > 0 ? 'unsure' : 'correct', issues: [], unknown };
}

