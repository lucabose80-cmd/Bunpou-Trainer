export type VerbClass = 'ichidan' | 'godan' | 'suru' | 'kuru';

export type VerbForm =
  | 'dict'
  | 'masuStem'
  | 'masu'
  | 'masen'
  | 'mashita'
  | 'masendeshita'
  | 'mashou'
  | 'te'
  | 'ta'
  | 'nai'
  | 'nakatta'
  | 'nakute'
  | 'nakereba'
  | 'nakutemoii'
  | 'potential'
  | 'potentialMasu'
  | 'potentialMasen'
  | 'ba'
  | 'volitional'
  | 'passive'
  | 'passivePast'
  | 'causative'
  | 'causativeTe'
  | 'causativePassive'
  | 'causativePassivePast';

export type AdjClass = 'i' | 'na';

export type AdjForm =
  | 'plain'
  | 'negative'
  | 'past'
  | 'pastNegative'
  | 'te'
  | 'adverb'
  | 'ba'
  | 'tara'
  | 'sou'
  | 'modifier'
  | 'noni'
  | 'node';

export interface ConjugatedSurface {
  dict: string;
  kana: string;
  ruby: string;
}

export interface VerbInput {
  dict: string;
  kana: string;
  ruby: string;
  verbClass: VerbClass;
}

export interface AdjInput {
  dict: string;
  kana: string;
  ruby: string;
  adjClass: AdjClass;
}

const GODAN_I: Record<string, string> = {
  う: 'い', つ: 'ち', る: 'り', む: 'み', ぶ: 'び', ぬ: 'に', く: 'き', ぐ: 'ぎ', す: 'し',
};
const GODAN_A: Record<string, string> = {
  う: 'わ', つ: 'た', る: 'ら', む: 'ま', ぶ: 'ば', ぬ: 'な', く: 'か', ぐ: 'が', す: 'さ',
};
const GODAN_E: Record<string, string> = {
  う: 'え', つ: 'て', る: 'れ', む: 'め', ぶ: 'べ', ぬ: 'ね', く: 'け', ぐ: 'げ', す: 'せ',
};
const GODAN_O: Record<string, string> = {
  う: 'お', つ: 'と', る: 'ろ', む: 'も', ぶ: 'ぼ', ぬ: 'の', く: 'こ', ぐ: 'ご', す: 'そ',
};
const GODAN_TE: Record<string, string> = {
  う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して',
};
const GODAN_TA: Record<string, string> = {
  う: 'った', つ: 'った', る: 'った', む: 'んだ', ぶ: 'んだ', ぬ: 'んだ', く: 'いた', ぐ: 'いだ', す: 'した',
};

const ARU_NEGATIVE: Partial<Record<VerbForm, string>> = {
  nai: 'ない', nakatta: 'なかった', nakute: 'なくて', nakereba: 'なければ', nakutemoii: 'なくてもいい',
};

function replaceSuffix(base: string, oldSuffixLen: number, nextSuffix: string): string {
  return base.slice(0, base.length - oldSuffixLen) + nextSuffix;
}

function conjByClass(
  dict: string,
  kana: string,
  ruby: string,
  verbClass: VerbClass,
  form: VerbForm,
): ConjugatedSurface {
  if (form === 'dict') return { dict, kana, ruby };

  // Handle する & compound 〜する verbs (e.g. 勉強する)
  if (verbClass === 'suru') {
    const stemD = replaceSuffix(dict, 2, '');
    const stemK = replaceSuffix(kana, 2, '');
    const stemR = replaceSuffix(ruby, 2, '');
    const map: Record<Exclude<VerbForm, 'dict'>, string> = {
      masuStem: 'し',
      masu: 'します',
      masen: 'しません',
      mashita: 'しました',
      masendeshita: 'しませんでした',
      mashou: 'しましょう',
      te: 'して',
      ta: 'した',
      nai: 'しない',
      nakatta: 'しなかった',
      nakute: 'しなくて',
      nakereba: 'しなければ',
      nakutemoii: 'しなくてもいい',
      potential: 'できる',
      potentialMasu: 'できます',
      potentialMasen: 'できません',
      ba: 'すれば',
      volitional: 'しよう',
      passive: 'される',
      passivePast: 'されました',
      causative: 'させる',
      causativeTe: 'させて',
      causativePassive: 'させられる',
      causativePassivePast: 'させられました',
    };
    const suf = map[form];
    return { dict: stemD + suf, kana: stemK + suf, ruby: stemR + suf };
  }

  // Handle 来る (irregular)
  if (verbClass === 'kuru') {
    const stemD = replaceSuffix(dict, 2, '');
    const stemK = replaceSuffix(kana, 2, '');
    const stemR = replaceSuffix(ruby, ruby.endsWith('来[く]る') ? 5 : 2, '');
    const isAnnotatedKuru = ruby.endsWith('来[く]る');
    const readings: Record<Exclude<VerbForm, 'dict'>, { k: string; d: string; r: string }> = {
      masuStem: { k: 'き', d: '来', r: isAnnotatedKuru ? '来[き]' : 'き' },
      masu: { k: 'きます', d: '来ます', r: isAnnotatedKuru ? '来[き]ます' : 'きます' },
      masen: { k: 'きません', d: '来ません', r: isAnnotatedKuru ? '来[き]ません' : 'きません' },
      mashita: { k: 'きました', d: '来ました', r: isAnnotatedKuru ? '来[き]ました' : 'きました' },
      masendeshita: { k: 'きませんでした', d: '来ませんでした', r: isAnnotatedKuru ? '来[き]ませんでした' : 'きませんでした' },
      mashou: { k: 'きましょう', d: '来ましょう', r: isAnnotatedKuru ? '来[き]ましょう' : 'きましょう' },
      te: { k: 'きて', d: '来て', r: isAnnotatedKuru ? '来[き]て' : 'きて' },
      ta: { k: 'きた', d: '来た', r: isAnnotatedKuru ? '来[き]た' : 'きた' },
      nai: { k: 'こない', d: '来ない', r: isAnnotatedKuru ? '来[こ]ない' : 'こない' },
      nakatta: { k: 'こなかった', d: '来なかった', r: isAnnotatedKuru ? '来[こ]なかった' : 'こなかった' },
      nakute: { k: 'こなくて', d: '来なくて', r: isAnnotatedKuru ? '来[こ]なくて' : 'こなくて' },
      nakereba: { k: 'こなければ', d: '来なければ', r: isAnnotatedKuru ? '来[こ]なければ' : 'こなければ' },
      nakutemoii: { k: 'こなくてもいい', d: '来なくてもいい', r: isAnnotatedKuru ? '来[こ]なくてもいい' : 'こなくてもいい' },
      potential: { k: 'こられる', d: '来られる', r: isAnnotatedKuru ? '来[こ]られる' : 'こられる' },
      potentialMasu: { k: 'こられます', d: '来られます', r: isAnnotatedKuru ? '来[こ]られます' : 'こられます' },
      potentialMasen: { k: 'こられません', d: '来られません', r: isAnnotatedKuru ? '来[こ]られません' : 'こられません' },
      ba: { k: 'くれば', d: '来れば', r: isAnnotatedKuru ? '来[く]れば' : 'くれば' },
      volitional: { k: 'こよう', d: '来よう', r: isAnnotatedKuru ? '来[こ]よう' : 'こよう' },
      passive: { k: 'こられる', d: '来られる', r: isAnnotatedKuru ? '来[こ]られる' : 'こられる' },
      passivePast: { k: 'こられました', d: '来られました', r: isAnnotatedKuru ? '来[こ]られました' : 'こられました' },
      causative: { k: 'こさせる', d: '来させる', r: isAnnotatedKuru ? '来[こ]させる' : 'こさせる' },
      causativeTe: { k: 'こさせて', d: '来させて', r: isAnnotatedKuru ? '来[こ]させて' : 'こさせて' },
      causativePassive: { k: 'こさせられる', d: '来させられる', r: isAnnotatedKuru ? '来[こ]させられる' : 'こさせられる' },
      causativePassivePast: { k: 'こさせられました', d: '来させられました', r: isAnnotatedKuru ? '来[こ]させられました' : 'こさせられました' },
    };
    const item = readings[form];
    return { dict: stemD + item.d, kana: stemK + item.k, ruby: stemR + item.r };
  }

  // Ichidan (ru-verbs)
  if (verbClass === 'ichidan') {
    const map: Record<Exclude<VerbForm, 'dict'>, string> = {
      masuStem: '',
      masu: 'ます',
      masen: 'ません',
      mashita: 'ました',
      masendeshita: 'ませんでした',
      mashou: 'ましょう',
      te: 'て',
      ta: 'た',
      nai: 'ない',
      nakatta: 'なかった',
      nakute: 'なくて',
      nakereba: 'なければ',
      nakutemoii: 'なくてもいい',
      potential: 'られる',
      potentialMasu: 'られます',
      potentialMasen: 'られません',
      ba: 'れば',
      volitional: 'よう',
      passive: 'られる',
      passivePast: 'られました',
      causative: 'させる',
      causativeTe: 'させて',
      causativePassive: 'させられる',
      causativePassivePast: 'させられました',
    };
    const suf = map[form];
    return {
      dict: replaceSuffix(dict, 1, suf),
      kana: replaceSuffix(kana, 1, suf),
      ruby: replaceSuffix(ruby, 1, suf),
    };
  }

  // The plain negative of ある is ない alone, never あらない.
  if (kana === 'ある' && ARU_NEGATIVE[form]) {
    const value = ARU_NEGATIVE[form];
    return { dict: value, kana: value, ruby: value };
  }

  // Godan (u-verbs)
  const last = dict[dict.length - 1];
  const isIku = dict.endsWith('行く') || kana === 'いく';
  const map: Record<Exclude<VerbForm, 'dict'>, string> = {
    masuStem: GODAN_I[last],
    masu: `${GODAN_I[last]}ます`,
    masen: `${GODAN_I[last]}ません`,
    mashita: `${GODAN_I[last]}ました`,
    masendeshita: `${GODAN_I[last]}ませんでした`,
    mashou: `${GODAN_I[last]}ましょう`,
    te: isIku && last === 'く' ? 'って' : GODAN_TE[last],
    ta: isIku && last === 'く' ? 'った' : GODAN_TA[last],
    nai: `${GODAN_A[last]}ない`,
    nakatta: `${GODAN_A[last]}なかった`,
    nakute: `${GODAN_A[last]}なくて`,
    nakereba: `${GODAN_A[last]}なければ`,
    nakutemoii: `${GODAN_A[last]}なくてもいい`,
    potential: `${GODAN_E[last]}る`,
    potentialMasu: `${GODAN_E[last]}ます`,
    potentialMasen: `${GODAN_E[last]}ません`,
    ba: `${GODAN_E[last]}ば`,
    volitional: `${GODAN_O[last]}う`,
    passive: `${GODAN_A[last]}れる`,
    passivePast: `${GODAN_A[last]}れました`,
    causative: `${GODAN_A[last]}せる`,
    causativeTe: `${GODAN_A[last]}せて`,
    causativePassive: last === 'す' ? 'させられる' : `${GODAN_A[last]}される`,
    causativePassivePast: last === 'す' ? 'させられました' : `${GODAN_A[last]}されました`,
  };
  const suf = map[form];
  return {
    dict: replaceSuffix(dict, 1, suf),
    kana: replaceSuffix(kana, 1, suf),
    ruby: replaceSuffix(ruby, 1, suf),
  };
}

export function conjugateVerb(verb: VerbInput, form: VerbForm): ConjugatedSurface {
  return conjByClass(verb.dict, verb.kana, verb.ruby, verb.verbClass, form);
}

export function conjugateAdj(adj: AdjInput, form: AdjForm): ConjugatedSurface {
  const { dict, kana, ruby, adjClass } = adj;

  if (adjClass === 'na') {
    const map: Record<AdjForm, string> = {
      plain: '',
      negative: 'じゃない',
      past: 'だった',
      pastNegative: 'じゃなかった',
      te: 'で',
      adverb: 'に',
      ba: 'なら',
      tara: 'だったら',
      sou: 'そう',
      modifier: 'な',
      noni: 'なのに',
      node: 'なので',
    };
    const suf = map[form];
    return { dict: dict + suf, kana: kana + suf, ruby: ruby + suf };
  }

  // Irregular いい
  if (dict === 'いい' || kana === 'いい') {
    const iiMap: Record<AdjForm, string> = {
      plain: 'いい',
      negative: 'よくない',
      past: 'よかった',
      pastNegative: 'よくなかった',
      te: 'よくて',
      adverb: 'よく',
      ba: 'よければ',
      tara: 'よかったら',
      sou: 'よさそう',
      modifier: 'いい',
      noni: 'いいのに',
      node: 'いいので',
    };
    const val = iiMap[form];
    return { dict: val, kana: val, ruby: val };
  }

  // Regular い-adjectives
  const map: Record<AdjForm, { drop: number; suf: string }> = {
    plain: { drop: 0, suf: '' },
    negative: { drop: 1, suf: 'くない' },
    past: { drop: 1, suf: 'かった' },
    pastNegative: { drop: 1, suf: 'くなかった' },
    te: { drop: 1, suf: 'くて' },
    adverb: { drop: 1, suf: 'く' },
    ba: { drop: 1, suf: 'ければ' },
    tara: { drop: 1, suf: 'かったら' },
    sou: { drop: 1, suf: 'そう' },
    modifier: { drop: 0, suf: '' },
    noni: { drop: 0, suf: 'のに' },
    node: { drop: 0, suf: 'ので' },
  };
  const { drop, suf } = map[form];
  return {
    dict: drop ? replaceSuffix(dict, drop, suf) : dict + suf,
    kana: drop ? replaceSuffix(kana, drop, suf) : kana + suf,
    ruby: drop ? replaceSuffix(ruby, drop, suf) : ruby + suf,
  };
}
