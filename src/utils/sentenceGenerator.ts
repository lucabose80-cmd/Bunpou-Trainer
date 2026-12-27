import {
  ACTION_FRAMES,
  ActionFrame,
  ActionTag,
  ADJ_FRAMES,
  AdjFrame,
  CAUSATIVE_SCENARIOS,
  COMPARISON_PAIRS,
  EXISTENCE_SCENARIOS,
  FAVOR_SCENARIOS,
  PASSIVE_SCENARIOS,
  PLACE_BY_ID,
  PLACE_ITEMS,
  TIME_ITEMS,
} from '../data/vocabBank';
import { Exercise, ExerciseType, VocabHint } from '../types/grammar';
import { conjugateAdj, conjugateVerb, VerbForm } from './japaneseConjugator';

function pick<T>(items: T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length) % items.length];
}

function makeId(grammarId: string, type: ExerciseType, rng: () => number): string {
  return `gen-${grammarId}-${type}-${Math.floor(rng() * 1_000_000)}`;
}

function buildActionPhrase(frame: ActionFrame, form: VerbForm) {
  const v = conjugateVerb(frame.verb, form);
  const objDict = frame.object ? `${frame.object.jp}${frame.particle}` : '';
  const objKana = frame.object ? `${frame.object.reading}${frame.particle}` : '';
  const objRuby = frame.object ? `${frame.object.ruby}${frame.particle}` : '';
  return {
    dict: objDict + v.dict,
    kana: objKana + v.kana,
    ruby: objRuby + v.ruby,
    verb: v,
    objDict,
    objKana,
    objRuby,
  };
}

function makeVerbHints(frame: ActionFrame): VocabHint[] {
  const hints: VocabHint[] = [];
  if (frame.object) {
    hints.push({ jp: `${frame.object.jp} (${frame.object.reading})`, de: frame.object.de });
  }
  hints.push({ jp: `${frame.verb.dict} (${frame.verb.kana})`, de: frame.infinitiveDe });
  return hints;
}

const VERB_GRAMMAR_FORMS: Record<
  string,
  {
    form: VerbForm;
    requiredTag: ActionTag;
    suffixDict: string;
    suffixKana: string;
    suffixRuby: string;
    deLabel: (f: ActionFrame) => string;
    cue: (f: ActionFrame) => string;
    hint: string;
    explanation: (f: ActionFrame, v: string) => string;
  }
> = {
  'n5-masu-past': {
    form: 'mashita',
    requiredTag: 'plan',
    suffixDict: '',
    suffixKana: '',
    suffixRuby: '',
    deLabel: (f) => `Ich ${f.pastDe}.`,
    cue: (f) => `${f.verb.ruby} → Vergangenheit (höflich)`,
    hint: '〜ます wird in der Vergangenheit zu 〜ました.',
    explanation: (f, v) => `Die höfliche Vergangenheitsform von ${f.verb.ruby} ist ${v}.`,
  },
  'n5-te-iru': {
    form: 'te',
    requiredTag: 'continuous',
    suffixDict: 'います',
    suffixKana: 'います',
    suffixRuby: 'います',
    deLabel: (f) => `Ich ${f.presentDe} gerade.`,
    cue: (f) => `${f.verb.ruby} → Verlaufsform (höflich)`,
    hint: 'て-Form + います.',
    explanation: (_f, v) => `Mit ${v}います drückst du eine gerade laufende Handlung aus.`,
  },
  'n5-te-kudasai': {
    form: 'te',
    requiredTag: 'requestable',
    suffixDict: 'ください',
    suffixKana: 'ください',
    suffixRuby: 'ください',
    deLabel: (f) => `Bitte: ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → höfliche Bitte`,
    hint: 'て-Form + ください.',
    explanation: (f, v) => `Aus der て-Form von ${f.verb.ruby} entsteht mit ください eine höfliche Bitte: ${v}ください.`,
  },
  'n5-te-mo-ii': {
    form: 'te',
    requiredTag: 'requestable',
    suffixDict: 'もいいですか',
    suffixKana: 'もいいですか',
    suffixRuby: 'もいいですか',
    deLabel: (f) => `Darf ich ${f.infinitiveDe}?`,
    cue: (f) => `${f.verb.ruby} → Erlaubnis fragen`,
    hint: 'て-Form + もいいですか.',
    explanation: (f, v) => `Mit ${v}もいいですか fragst du höflich um Erlaubnis (${f.verb.ruby}).`,
  },
  'n5-te-wa-ikenai': {
    form: 'te',
    requiredTag: 'prohibitable',
    suffixDict: 'はいけません',
    suffixKana: 'はいけません',
    suffixRuby: 'はいけません',
    deLabel: (f) => `Man darf hier nicht ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → Verbot (höflich)`,
    hint: 'て-Form + はいけません.',
    explanation: (_f, v) => `Für Verbote nutzt man ${v}はいけません (ては + いけません).`,
  },
  'n5-tai': {
    form: 'masuStem',
    requiredTag: 'desirable',
    suffixDict: 'たいです',
    suffixKana: 'たいです',
    suffixRuby: 'たいです',
    deLabel: (f) => `Ich möchte ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → Wunschform`,
    hint: 'Verb-Stamm + たいです.',
    explanation: (f, v) => `Der ます-Stamm von ${f.verb.ruby} + たいです ergibt ${v}たいです.`,
  },
  'n5-nai-de-kudasai': {
    form: 'nai',
    requiredTag: 'prohibitable',
    suffixDict: 'でください',
    suffixKana: 'でください',
    suffixRuby: 'でください',
    deLabel: (f) => `Bitte nicht ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → verneinte Bitte`,
    hint: 'ない-Form + でください.',
    explanation: (_f, v) => `Für negative Bitten nutzt man immer die ない-Form + でください: ${v}でください.`,
  },
  'n5-koto-ga-dekiru': {
    form: 'dict',
    requiredTag: 'skill',
    suffixDict: 'ことができます',
    suffixKana: 'ことができます',
    suffixRuby: 'ことができます',
    deLabel: (f) => `Ich kann ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → können (N5-Form)`,
    hint: 'Wörterbuchform + ことができます.',
    explanation: (_f, v) => `Vor ことができます steht immer die Grundform: ${v}ことができます.`,
  },
  'n5-ta-koto-ga-aru': {
    form: 'ta',
    requiredTag: 'experience',
    suffixDict: 'ことがあります',
    suffixKana: 'ことがあります',
    suffixRuby: 'ことがあります',
    deLabel: (f) => `Ich habe schon einmal: ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → Erfahrung`,
    hint: 'た-Form + ことがあります.',
    explanation: (_f, v) => `Für Lebenserfahrungen steht die た-Form vor ことがあります: ${v}ことがあります.`,
  },
  'n5-hou-ga-ii': {
    form: 'ta',
    requiredTag: 'habit',
    suffixDict: 'ほうがいいです',
    suffixKana: 'ほうがいいです',
    suffixRuby: 'ほうがいいです',
    deLabel: (f) => `Es ist besser, wenn du: ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → Ratschlag`,
    hint: 'た-Form + ほうがいいです.',
    explanation: (_f, v) => `Bei positiven Ratschlägen ist die た-Form (${v}ほうがいいです) am natürlichsten.`,
  },
  'n5-tsumori': {
    form: 'dict',
    requiredTag: 'plan',
    suffixDict: 'つもりです',
    suffixKana: 'つもりです',
    suffixRuby: 'つもりです',
    deLabel: (f) => `Ich habe vor: ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → feste Absicht`,
    hint: 'Wörterbuchform + つもりです.',
    explanation: (_f, v) => `Mit ${v}つもりです drückst du einen konkreten Plan aus.`,
  },
  'n4-potential': {
    form: 'potentialMasu',
    requiredTag: 'skill',
    suffixDict: '',
    suffixKana: '',
    suffixRuby: '',
    deLabel: (f) => `Ich kann ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → Potentialform (höflich)`,
    hint: 'Ichidan: 〜られる · Godan: e-Reihe + ます.',
    explanation: (f, v) => `Die höfliche Potentialform von ${f.verb.ruby} lautet ${v}.`,
  },
  'n4-nakereba-naranai': {
    form: 'nakereba',
    requiredTag: 'must',
    suffixDict: 'なりません',
    suffixKana: 'なりません',
    suffixRuby: 'なりません',
    deLabel: (f) => `Ich muss ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → Pflicht`,
    hint: 'ない-Form ohne い + ければなりません.',
    explanation: (_f, v) => `Mit ${v}なりません drückst du eine Pflicht aus.`,
  },
  'n4-nakute-mo-ii': {
    form: 'nakutemoii',
    requiredTag: 'must',
    suffixDict: 'です',
    suffixKana: 'です',
    suffixRuby: 'です',
    deLabel: (f) => `Du musst nicht ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → keine Pflicht`,
    hint: 'ない-Form ohne い + くてもいいです.',
    explanation: (_f, v) => `Mit ${v}です hebst du eine Pflicht auf.`,
  },
  'n4-te-miru': {
    form: 'te',
    requiredTag: 'tryable',
    suffixDict: 'みます',
    suffixKana: 'みます',
    suffixRuby: 'みます',
    deLabel: (f) => `Ich probiere mal: ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → ausprobieren`,
    hint: 'て-Form + みます.',
    explanation: (_f, v) => `${v}みます bedeutet „testweise ausprobieren“.`,
  },
  'n4-te-shimau': {
    form: 'te',
    requiredTag: 'accidental',
    suffixDict: 'しまいました',
    suffixKana: 'しまいました',
    suffixRuby: 'しまいました',
    deLabel: (f) => `Leider ${f.pastDe}.`,
    cue: (f) => `${f.verb.ruby} → Versehen / Bedauern`,
    hint: 'て-Form + しまいました.',
    explanation: (_f, v) => `${v}しまいました drückt Bedauern über ein Missgeschick aus.`,
  },
  'n4-te-oku': {
    form: 'te',
    requiredTag: 'preparable',
    suffixDict: 'おきます',
    suffixKana: 'おきます',
    suffixRuby: 'おきます',
    deLabel: (f) => `Ich tue im Voraus: ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → Vorbereitung`,
    hint: 'て-Form + おきます.',
    explanation: (_f, v) => `${v}おきます beschreibt eine vorbereitende Handlung.`,
  },
  'n4-you-ni-naru': {
    form: 'potential',
    requiredTag: 'skill',
    suffixDict: 'ようになりました',
    suffixKana: 'ようになりました',
    suffixRuby: 'ようになりました',
    deLabel: (f) => `Ich kann jetzt endlich ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → Entwicklung einer Fähigkeit`,
    hint: 'Potentialform + ようになりました.',
    explanation: (_f, v) => `${v}ようになりました beschreibt eine neu erworbene Fähigkeit.`,
  },
  'n4-you-ni-suru': {
    form: 'dict',
    requiredTag: 'habit',
    suffixDict: 'ようにしています',
    suffixKana: 'ようにしています',
    suffixRuby: 'ようにしています',
    deLabel: (f) => `Ich achte darauf: ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → bewusste Gewohnheit`,
    hint: 'Wörterbuchform + ようにしています.',
    explanation: (_f, v) => `${v}ようにしています betont deine eigene Mühe.`,
  },
  'n4-volitional': {
    form: 'volitional',
    requiredTag: 'plan',
    suffixDict: 'と思います',
    suffixKana: 'とおもいます',
    suffixRuby: 'と思[おも]います',
    deLabel: (f) => `Ich denke, ich werde ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → Volitional + と思います`,
    hint: 'Volitional-Form + と思[おも]います.',
    explanation: (_f, v) => `Mit ${v}と思[おも]います drückst du eine Absicht aus.`,
  },
  'n4-causative': {
    form: 'causativeTe',
    requiredTag: 'desirable',
    suffixDict: 'ください',
    suffixKana: 'ください',
    suffixRuby: 'ください',
    deLabel: (f) => `Bitte lass mich ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.ruby} → Kausativ + ください`,
    hint: 'Kausativ て-Form + ください.',
    explanation: (_f, v) => `${v}ください ist eine sehr höfliche Bitte („bitte lass mich ...“).`,
  },
};

function generateFromAdj(
  grammarId: string,
  preferredType: ExerciseType | undefined,
  rng: () => number,
): Exercise {
  let pool = ADJ_FRAMES;
  if (grammarId === 'n5-naru') {
    pool = ADJ_FRAMES.filter((f) => f.tags.includes('changeable'));
  } else if (grammarId === 'n4-sou-appearance') {
    pool = ADJ_FRAMES.filter((f) => f.tags.includes('observable'));
  } else if (grammarId === 'n4-shi') {
    pool = ADJ_FRAMES.filter((f) => f.tags.includes('positive'));
  }
  const frame: AdjFrame = pick(pool.length > 0 ? pool : ADJ_FRAMES, rng);

  const type: ExerciseType =
    preferredType === 'puzzle' || preferredType === 'translate' || preferredType === 'cloze'
      ? preferredType
      : pick(['cloze', 'translate', 'puzzle'], rng);

  if (grammarId === 'n5-adj-i-na') {
    const neg = conjugateAdj(frame.adj, 'negative');
    if (type === 'puzzle') {
      return {
        id: makeId(grammarId, 'puzzle', rng),
        grammarId,
        type: 'puzzle',
        isGenerated: true,
        promptDe: `Baue den Satz: „${frame.subject.de} ist nicht ${frame.de}.“`,
        tokens: [`${frame.subject.ruby}は`, `${neg.ruby}`, 'です。'],
        distractor: `${frame.adj.ruby}です。`,
        hint: frame.adj.adjClass === 'i' ? 'い-Adjektiv → 〜くない.' : 'な-Adjektiv → 〜じゃない.',
        explanationDe: `Die Verneinung von ${frame.adj.ruby} lautet ${neg.ruby}.`,
      };
    }
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Verneine das Adjektiv „${frame.de}“ (${frame.adj.ruby}).`,
      sentenceBefore: `${frame.subject.ruby}は`,
      sentenceAfter: 'です。',
      cue: `${frame.adj.ruby} → nicht ${frame.de}`,
      acceptedAnswers: [neg.dict, neg.kana],
      acceptedKana: [neg.kana],
      displayAnswer: neg.ruby,
      hint: frame.adj.adjClass === 'i' ? 'Ersetze い durch くない.' : 'Hänge じゃない an.',
      explanationDe: `${frame.adj.ruby} ist ein ${frame.adj.adjClass}-Adjektiv → ${neg.ruby}.`,
    };
  }

  if (grammarId === 'n5-naru') {
    const adv = conjugateAdj(frame.adj, 'adverb');
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Forme um: „${frame.subject.de} ist ${frame.de} geworden.“`,
      sentenceBefore: `${frame.subject.ruby}は`,
      sentenceAfter: 'なりました。',
      cue: `${frame.adj.ruby} → vor なりました`,
      acceptedAnswers: [adv.dict, adv.kana],
      acceptedKana: [adv.kana],
      displayAnswer: adv.ruby,
      hint: frame.adj.adjClass === 'i' ? 'い-Adjektiv + なる → 〜くなる.' : 'な-Adjektiv + なる → 〜になる.',
      explanationDe: `${frame.adj.ruby} wird vor なりました zu ${adv.ruby}.`,
    };
  }

  if (grammarId === 'n4-ba') {
    const ba = conjugateAdj(frame.adj, 'ba');
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Setze „${frame.de}“ (${frame.adj.ruby}) in die ば-Form.`,
      sentenceBefore: `${frame.subject.ruby}が`,
      sentenceAfter: '、助[たす]かります。',
      cue: `${frame.adj.ruby} → wenn es ${frame.de} ist`,
      acceptedAnswers: [ba.dict, ba.kana],
      acceptedKana: [ba.kana],
      displayAnswer: ba.ruby,
      hint: frame.adj.adjClass === 'i' ? 'い → ければ.' : 'な-Adjektiv → なら.',
      explanationDe: `${frame.adj.ruby} → ${ba.ruby}.`,
    };
  }

  if (grammarId === 'n4-tara') {
    const tara = conjugateAdj(frame.adj, 'tara');
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Setze „${frame.de}“ (${frame.adj.ruby}) in die たら-Form.`,
      sentenceBefore: `${frame.subject.ruby}が`,
      sentenceAfter: '、行[い]きます。',
      cue: `${frame.adj.ruby} → たら-Form`,
      acceptedAnswers: [tara.dict, tara.kana],
      acceptedKana: [tara.kana],
      displayAnswer: tara.ruby,
      hint: frame.adj.adjClass === 'i' ? 'い → かったら.' : 'な-Adjektiv → だったら.',
      explanationDe: `${frame.adj.ruby} → ${tara.ruby}.`,
    };
  }

  if (grammarId === 'n4-sou-appearance') {
    const sou = conjugateAdj(frame.adj, 'sou');
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Drücke den ersten Eindruck aus: „${frame.subject.de} sieht ${frame.de} aus.“`,
      sentenceBefore: `${frame.subject.ruby}は`,
      sentenceAfter: 'ですね。',
      cue: `${frame.adj.ruby} → sieht ... aus`,
      acceptedAnswers: [sou.dict, sou.kana],
      acceptedKana: [sou.kana],
      displayAnswer: sou.ruby,
      hint: frame.adj.dict === 'いい' ? 'Ausnahme bei いい: よさそう!' : 'い fällt weg vor そう.',
      explanationDe: `${frame.adj.ruby} → ${sou.ruby} („sieht ${frame.de} aus“).`,
    };
  }

  if (grammarId === 'n4-noni') {
    const noni = conjugateAdj(frame.adj, 'noni');
    const tail = frame.tags.includes('positive') ? '、あまり使[つか]われていません。' : '、人気[にんき]があります。';
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Drücke Gegensatz aus: „Obwohl ${frame.subject.de} ${frame.de} ist …“`,
      sentenceBefore: `${frame.subject.ruby}は`,
      sentenceAfter: tail,
      cue: `${frame.adj.ruby} + obwohl`,
      acceptedAnswers: [noni.dict, noni.kana],
      acceptedKana: [noni.kana],
      displayAnswer: noni.ruby,
      hint: frame.adj.adjClass === 'na' ? 'な-Adjektiv braucht なのに!' : 'い-Adjektiv + のに.',
      explanationDe: `${frame.adj.ruby} → ${noni.ruby}.`,
    };
  }

  if (grammarId === 'n4-node') {
    const node = conjugateAdj(frame.adj, 'node');
    const tail = frame.tags.includes('positive') ? '、よく行[い]きます。' : '、今日[きょう]はやめます。';
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Höfliche Begründung: „Da ${frame.subject.de} ${frame.de} ist …“`,
      sentenceBefore: `${frame.subject.ruby}は`,
      sentenceAfter: tail,
      cue: `${frame.adj.ruby} + da/weil`,
      acceptedAnswers: [node.dict, node.kana],
      acceptedKana: [node.kana],
      displayAnswer: node.ruby,
      hint: frame.adj.adjClass === 'na' ? 'な-Adjektiv braucht なので!' : 'い-Adjektiv + ので.',
      explanationDe: `${frame.adj.ruby} → ${node.ruby}.`,
    };
  }

  if (grammarId === 'n4-shi') {
    const shiForm = frame.adj.adjClass === 'na' ? `${frame.adj.dict}だし` : `${frame.adj.dict}し`;
    const shiKana = frame.adj.adjClass === 'na' ? `${frame.adj.kana}だし` : `${frame.adj.kana}し`;
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Aufzählung: „${frame.subject.de} ist ${frame.de} und außerdem …“`,
      sentenceBefore: `${frame.subject.ruby}は`,
      sentenceAfter: '、おすすめですよ。',
      cue: `${frame.adj.ruby} + し`,
      acceptedAnswers: [shiForm, shiKana],
      acceptedKana: [shiKana],
      displayAnswer: frame.adj.adjClass === 'na' ? `${frame.adj.ruby}だし` : `${frame.adj.ruby}し`,
      hint: frame.adj.adjClass === 'na' ? 'な-Adjektiv braucht だし!' : 'い-Adjektiv + し.',
      explanationDe: `Richtige Verbindung vor し: ${frame.adj.ruby}${frame.adj.adjClass === 'na' ? 'だし' : 'し'}.`,
    };
  }

  const suffix =
    grammarId === 'n4-rashii-youda'
      ? { d: 'らしいです', k: 'らしいです', label: 'Es heißt, ...' }
      : grammarId === 'n5-kara'
        ? { d: 'から', k: 'から', label: 'Weil ...' }
        : { d: 'でしょう', k: 'でしょう', label: 'wohl' };
  const copula = frame.adj.adjClass === 'na' && grammarId === 'n5-kara' ? 'だ' : '';
  const ansD = frame.adj.dict + copula + suffix.d;
  const ansK = frame.adj.kana + copula + suffix.k;
  const ansR = frame.adj.ruby + copula + suffix.d;
  return {
    id: makeId(grammarId, 'translate', rng),
    grammarId,
    type: 'translate',
    isGenerated: true,
    promptDe: `Schreibe: „${frame.subject.de} (${suffix.label}) ${frame.de}.“`,
    vocabHints: [
      { jp: `${frame.subject.jp} (${frame.subject.reading})`, de: frame.subject.de },
      { jp: `${frame.adj.dict} (${frame.adj.kana})`, de: frame.de },
    ],
    acceptedAnswers: [`${frame.subject.jp}は${ansD}`, ansD],
    acceptedKana: [`${frame.subject.reading}は${ansK}`, ansK],
    displayAnswer: `${frame.subject.ruby}は${ansR}`,
    hint: `Verbinde ${frame.adj.ruby} mit ${suffix.d}.`,
    explanationDe: `${frame.subject.ruby}は${ansR}.`,
  };
}

export function generateExerciseForGrammar(
  grammarId: string,
  preferredType?: ExerciseType,
  rng: () => number = Math.random,
): Exercise | null {
  // Strictly curated passive scenarios
  if (grammarId === 'n4-passive') {
    const s = pick(PASSIVE_SCENARIOS, rng);
    const v = conjugateVerb(s.verb, 'passivePast');
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: s.passiveDe,
      sentenceBefore: `${s.agentRuby}に`,
      sentenceAfter: '。',
      cue: `${s.verb.ruby} → Passiv (Vergangenheit, höflich)`,
      acceptedAnswers: [v.dict, v.kana],
      acceptedKana: [v.kana],
      displayAnswer: v.ruby,
      hint: 'Ichidan: 〜られました · Godan: a-Reihe + れました.',
      explanationDe: `Der Handelnde (${s.agentRuby}) steht im Passiv mit に: ${s.agentRuby}に${v.ruby}.`,
    };
  }

  // Strictly curated favor scenarios
  if (grammarId === 'n4-ageru-morau-kureru') {
    const f = pick(FAVOR_SCENARIOS, rng);
    const v = conjugateVerb(f.verb, 'te');
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `${f.giverDe} ${f.favorDe}`,
      sentenceBefore: `${f.giverRuby}が${f.objectRuby}`,
      sentenceAfter: 'くれました。',
      cue: `${f.verb.ruby} → て-Form vor くれました`,
      acceptedAnswers: [v.dict, v.kana],
      acceptedKana: [v.kana],
      displayAnswer: `${v.ruby}くれました`,
      hint: 'Wenn jemand etwas netterweise für dich tut: て-Form + くれました.',
      explanationDe: `${f.giverRuby}が${f.objectRuby}${v.ruby}くれました.`,
    };
  }

  // Particle templates with strict semantic place matching!
  if (grammarId === 'n5-ni-de' || grammarId === 'n5-wo-e' || grammarId === 'n5-wa-ga') {
    const time = pick(TIME_ITEMS.slice(0, 3), rng);
    if (grammarId === 'n5-ni-de') {
      const actionsWithPlaces = ACTION_FRAMES.filter((f) => f.validPlaces.length > 0);
      const action = pick(actionsWithPlaces, rng);
      const placeId = pick(action.validPlaces, rng);
      const place = PLACE_BY_ID.get(placeId) ?? PLACE_ITEMS[0];
      const phrase = buildActionPhrase(action, 'masu');
      return {
        id: makeId(grammarId, 'cloze', rng),
        grammarId,
        type: 'cloze',
        isGenerated: true,
        promptDe: `Setze die passende Ortspartikel ein (${place.de}: ${action.infinitiveDe}).`,
        sentenceBefore: `${time.ruby}、${place.ruby}`,
        sentenceAfter: `${phrase.ruby}。`,
        cue: `Ort einer Handlung (${place.de})`,
        acceptedAnswers: ['で'],
        acceptedKana: ['で'],
        displayAnswer: 'で',
        hint: 'Wo eine aktive Handlung stattfindet, steht immer で.',
        explanationDe: `Da ${action.verb.ruby} eine aktive Handlung ist, markiert で den Ort (${place.ruby}で).`,
      };
    }
    if (grammarId === 'n5-wo-e') {
      const action = pick(ACTION_FRAMES.filter((f) => f.particle === 'を' && f.object), rng);
      const v = conjugateVerb(action.verb, 'masu');
      return {
        id: makeId(grammarId, 'cloze', rng),
        grammarId,
        type: 'cloze',
        isGenerated: true,
        promptDe: 'Markiere das direkte Objekt.',
        sentenceBefore: `${action.object!.ruby}`,
        sentenceAfter: `${v.ruby}。`,
        cue: 'Direktes Objekt (wo)',
        acceptedAnswers: ['を'],
        acceptedKana: ['を'],
        displayAnswer: 'を',
        hint: 'Tippe „wo“ im Romaji-Feld.',
        explanationDe: `を markiert das direkte Objekt (${action.object!.ruby}).`,
      };
    }
    const action = pick(ACTION_FRAMES.filter((f) => f.object && f.tags.includes('plan')), rng);
    const phrase = buildActionPhrase(action, 'masu');
    return {
      id: makeId(grammarId, 'puzzle', rng),
      grammarId,
      type: 'puzzle',
      isGenerated: true,
      promptDe: `Baue den Satz: „${time.de} ${action.presentDe}.“`,
      tokens: [`${time.ruby}、`, `${phrase.objRuby}`, `${phrase.verb.ruby}。`],
      distractor: 'が',
      hint: 'Zeit + Objekt + Verb.',
      explanationDe: 'Natürliche N5-Satzstellung: Zeitangabe zuerst, Verb am Ende.',
    };
  }

  // Adjective / nuance / conditional templates
  if (
    [
      'n5-adj-i-na',
      'n5-naru',
      'n5-deshou',
      'n5-kara',
      'n4-ba',
      'n4-tara',
      'n4-noni',
      'n4-node',
      'n4-sou-appearance',
      'n4-rashii-youda',
      'n4-shi',
    ].includes(grammarId)
  ) {
    return generateFromAdj(grammarId, preferredType, rng);
  }

  // n5-mae-ato & n5-te-form & n4-nara
  if (grammarId === 'n5-mae-ato') {
    const f = pick(ACTION_FRAMES.filter((a) => a.tags.includes('plan') || a.tags.includes('habit')), rng);
    const isBefore = rng() < 0.5;
    const v = conjugateVerb(f.verb, isBefore ? 'dict' : 'ta');
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: isBefore ? `Ergänze „bevor ich: ${f.infinitiveDe}“.` : `Ergänze „nachdem ich: ${f.infinitiveDe}“.`,
      sentenceBefore: `${f.object ? f.object.ruby + f.particle : ''}`,
      sentenceAfter: isBefore ? '前[まえ]に、準備[じゅんび]します。' : 'あとで、休[やす]みます。',
      cue: `${f.verb.ruby} → ${isBefore ? 'vor 前に' : 'vor あとで'}`,
      acceptedAnswers: [v.dict, v.kana],
      acceptedKana: [v.kana],
      displayAnswer: v.ruby,
      hint: isBefore ? 'Vor 前[まえ]に steht immer die Wörterbuchform!' : 'Vor あとで steht immer die た-Form!',
      explanationDe: `${f.verb.ruby} → ${v.ruby} ${isBefore ? '前[まえ]に' : 'あとで'}.`,
    };
  }

  if (grammarId === 'n5-te-form') {
    const f = pick(ACTION_FRAMES.filter((a) => a.tags.includes('plan') || a.tags.includes('continuous')), rng);
    const v = conjugateVerb(f.verb, 'te');
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Setze ${f.verb.ruby} in die て-Form.`,
      sentenceBefore: `${f.object ? f.object.ruby + f.particle : ''}`,
      sentenceAfter: '、帰[かえ]ります。',
      cue: `${f.verb.ruby} → て-Form`,
      acceptedAnswers: [v.dict, v.kana],
      acceptedKana: [v.kana],
      displayAnswer: v.ruby,
      hint: 'Verbinde zwei Handlungen mit der て-Form.',
      explanationDe: `Die て-Form von ${f.verb.ruby} lautet ${v.ruby}.`,
    };
  }

  if (grammarId === 'n4-nara') {
    const p = pick(PLACE_ITEMS, rng);
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Kontext-Bedingung: „Wenn es um ${p.de} geht …“`,
      sentenceBefore: `${p.ruby}`,
      sentenceAfter: '、あそこがいいですよ。',
      cue: 'Wenn es um ... geht',
      acceptedAnswers: ['なら'],
      acceptedKana: ['なら'],
      displayAnswer: 'なら',
      hint: 'Direkt nach dem Nomen ohne だ.',
      explanationDe: `${p.ruby}なら greift das Thema direkt aus dem Kontext auf.`,
    };
  }

  const extra = generateExtraGrammarExercise(grammarId, rng, preferredType);
  if (extra) return extra;

  // Standard verb conjugation templates with STRICT ActionTag filtering
  const spec = VERB_GRAMMAR_FORMS[grammarId];
  if (!spec) return null;

  const eligible = ACTION_FRAMES.filter((f) => f.tags.includes(spec.requiredTag));
  if (eligible.length === 0) return null;

  const frame = pick(eligible, rng);
  const phrase = buildActionPhrase(frame, spec.form);

  const chosenType: ExerciseType =
    preferredType && ['cloze', 'translate', 'puzzle'].includes(preferredType)
      ? preferredType
      : pick(['cloze', 'translate', 'puzzle'], rng);

  const ansDict = phrase.verb.dict + spec.suffixDict;
  const ansKana = phrase.verb.kana + spec.suffixKana;
  const ansRuby = phrase.verb.ruby + spec.suffixRuby;

  if (chosenType === 'puzzle' && frame.object) {
    return {
      id: makeId(grammarId, 'puzzle', rng),
      grammarId,
      type: 'puzzle',
      isGenerated: true,
      promptDe: `Baue den Satz: „${spec.deLabel(frame)}“`,
      tokens: [phrase.objRuby, phrase.verb.ruby, spec.suffixRuby].filter(Boolean),
      distractor: 'は',
      hint: spec.hint,
      explanationDe: spec.explanation(frame, phrase.verb.ruby),
    };
  }

  if (chosenType === 'translate') {
    return {
      id: makeId(grammarId, 'translate', rng),
      grammarId,
      type: 'translate',
      isGenerated: true,
      promptDe: `Schreibe auf Japanisch: „${spec.deLabel(frame)}“`,
      vocabHints: makeVerbHints(frame),
      acceptedAnswers: [phrase.objDict + ansDict, ansDict],
      acceptedKana: [phrase.objKana + ansKana, ansKana],
      displayAnswer: `${phrase.objRuby}${ansRuby}。`,
      hint: spec.hint,
      explanationDe: spec.explanation(frame, phrase.verb.ruby),
    };
  }

  return {
    id: makeId(grammarId, 'cloze', rng),
    grammarId,
    type: 'cloze',
    isGenerated: true,
    promptDe: spec.deLabel(frame),
    sentenceBefore: phrase.objRuby,
    sentenceAfter: `${spec.suffixRuby}。`,
    cue: spec.cue(frame),
    acceptedAnswers: [phrase.verb.dict, phrase.verb.kana, ansDict, ansKana],
    acceptedKana: [phrase.verb.kana, ansKana],
    displayAnswer: ansRuby,
    hint: spec.hint,
    explanationDe: spec.explanation(frame, phrase.verb.ruby),
  };
}

function rubyToPlainKana(rubyStr: string): { dict: string; kana: string } {
  const dict = rubyStr.replace(/\[([^\]]+)\]/g, '').replace(/[。、\s]+/g, '');
  const kana = rubyStr
    .replace(/([\u4e00-\u9faf\u3400-\u4dbf々]+)\[([^\]]+)\]/g, '$2')
    .replace(/\[([^\]]+)\]/g, '$1')
    .replace(/[。、\s]+/g, '');
  return { dict, kana };
}

function maybeVaryExercise(
  ex: Exercise | null,
  rng: () => number,
  preferredType?: ExerciseType,
): Exercise | null {
  if (!ex || ex.type !== 'cloze') return ex;
  const chosen: ExerciseType =
    preferredType && ['cloze', 'translate', 'puzzle'].includes(preferredType)
      ? preferredType
      : pick(['cloze', 'translate', 'puzzle'], rng);
  if (chosen === 'cloze') return ex;

  const fullRuby = `${ex.sentenceBefore}${ex.displayAnswer}${ex.sentenceAfter}`;
  const { dict: fullDict, kana: fullKana } = rubyToPlainKana(fullRuby);

  if (chosen === 'translate') {
    return {
      id: makeId(ex.grammarId, 'translate', rng),
      grammarId: ex.grammarId,
      type: 'translate',
      isGenerated: true,
      promptDe: `Schreibe auf Japanisch: ${ex.promptDe}`,
      vocabHints: [{ jp: ex.cue, de: 'Zielstruktur' }],
      acceptedAnswers: [fullDict, fullKana],
      acceptedKana: [fullKana],
      displayAnswer: fullRuby,
      hint: ex.hint,
      explanationDe: ex.explanationDe,
    };
  }

  const tokens = [ex.sentenceBefore, ex.displayAnswer, ex.sentenceAfter].filter((t) => t.trim().length > 0);
  if (tokens.length < 2) return ex;
  return {
    id: makeId(ex.grammarId, 'puzzle', rng),
    grammarId: ex.grammarId,
    type: 'puzzle',
    isGenerated: true,
    promptDe: `Baue den Satz: ${ex.promptDe}`,
    tokens,
    distractor: 'は',
    hint: ex.hint,
    explanationDe: ex.explanationDe,
  };
}

function generateExtraGrammarExercise(
  grammarId: string,
  rng: () => number,
  preferredType?: ExerciseType,
): Exercise | null {
  return maybeVaryExercise(generateExtraCloze(grammarId, rng), rng, preferredType);
}

function generateExtraCloze(grammarId: string, rng: () => number): Exercise | null {
  const safeFrame = (tag: ActionTag) => pick(ACTION_FRAMES.filter((f) => f.tags.includes(tag)), rng);
  const adjFrame = () => pick(ADJ_FRAMES, rng);
  const place = () => pick(PLACE_ITEMS, rng);
  const time = () => pick(TIME_ITEMS, rng);

  switch (grammarId) {
    case 'n5-desu-janai': {
      const pairs = [
        { subjRuby: '田中[たなか]さん', subjJp: '田中さん', subjDe: 'Herr Tanaka', roleRuby: '学生[がくせい]', roleJp: '学生', roleDe: 'Student' },
        { subjRuby: '山田[やまだ]さん', subjJp: '山田さん', subjDe: 'Herr Yamada', roleRuby: '先生[せんせい]', roleJp: '先生', roleDe: 'Lehrer' },
        { subjRuby: '私[わたし]', subjJp: '私', subjDe: 'ich', roleRuby: '医者[いしゃ]', roleJp: '医者', roleDe: 'Arzt' },
      ];
      const pair = pick(pairs, rng);
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„${pair.subjDe} ist kein ${pair.roleDe}.“`, sentenceBefore: `${pair.subjRuby}は${pair.roleRuby}`, sentenceAfter: '。',
        cue: 'nicht sein (Alltag, höflich)', acceptedAnswers: ['じゃないです', 'ではありません'], acceptedKana: ['じゃないです', 'ではありません'],
        displayAnswer: 'じゃないです', hint: 'Nomen + じゃないです.', explanationDe: `Verneinung von です im Alltag: ${pair.subjRuby}は${pair.roleRuby}じゃないです.`,
      };
    }
    case 'n5-deshita': {
      const t = time();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„${t.de} war frei.“`, sentenceBefore: `${t.ruby}は休[やす]み`, sentenceAfter: '。',
        cue: 'war (höflich)', acceptedAnswers: ['でした'], acceptedKana: ['でした'],
        displayAnswer: 'でした', hint: 'Vergangenheit von です.', explanationDe: `Nomen + でした bildet die Vergangenheit.`,
      };
    }
    case 'n5-ka-question': {
      const pairs = [
        { subjRuby: '田中[たなか]さん', subjDe: 'Herr Tanaka', roleRuby: '学生[がくせい]', roleDe: 'Student' },
        { subjRuby: '山田[やまだ]さん', subjDe: 'Herr Yamada', roleRuby: '日本人[にほんじん]', roleDe: 'Japaner' },
        { subjRuby: '佐藤[さとう]さん', subjDe: 'Herr Sato', roleRuby: '先生[せんせい]', roleDe: 'Lehrer' },
      ];
      const pair = pick(pairs, rng);
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ist ${pair.subjDe} ${pair.roleDe}?“`, sentenceBefore: `${pair.subjRuby}は${pair.roleRuby}です`, sentenceAfter: '。',
        cue: 'Fragepartikel', acceptedAnswers: ['か'], acceptedKana: ['か'],
        displayAnswer: 'か', hint: 'Am Satzende anhängen.', explanationDe: `Mit か wird die Aussage zur Frage.`,
      };
    }
    case 'n5-no-possession': {
      const p = place();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Der Bahnhof in der Nähe von ${p.de}.“`, sentenceBefore: `${p.ruby}`, sentenceAfter: '近[ちか]くの駅[えき]です。',
        cue: 'Verbindungspartikel', acceptedAnswers: ['の'], acceptedKana: ['の'],
        displayAnswer: 'の', hint: 'Verbindet zwei Nomen.', explanationDe: `の verbindet ${p.ruby} mit 近[ちか]く.`,
      };
    }
    case 'n5-mo': {
      const p = place();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich gehe auch zu/ins ${p.de}.“`, sentenceBefore: `${p.ruby}`, sentenceAfter: '行[い]きます。',
        cue: 'auch / ebenfalls', acceptedAnswers: ['にも', 'へも', 'も'], acceptedKana: ['にも', 'へも', 'も'],
        displayAnswer: 'にも', hint: 'も drückt „auch“ aus.', explanationDe: `Mit にも/も wird „auch“ ausgedrückt.`,
      };
    }
    case 'n5-to-ya': {
      const a = place();
      const b = pick(PLACE_ITEMS.filter((x) => x.id !== a.id), rng);
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„${a.de} und ${b.de}“ (vollständig)`, sentenceBefore: `${a.ruby}`, sentenceAfter: `${b.ruby}へ行[い]きました。`,
        cue: 'und (vollständig)', acceptedAnswers: ['と'], acceptedKana: ['と'],
        displayAnswer: 'と', hint: 'Vollständige Aufzählung mit と.', explanationDe: `${a.ruby}と${b.ruby} = genau diese beiden.`,
      };
    }
    case 'n5-kara-made': {
      const a = place();
      const b = pick(PLACE_ITEMS.filter((x) => x.id !== a.id), rng);
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Von ${a.de} bis ${b.de}.“`, sentenceBefore: `${a.ruby}から${b.ruby}`, sentenceAfter: '歩[ある]きます。',
        cue: 'bis', acceptedAnswers: ['まで'], acceptedKana: ['まで'],
        displayAnswer: 'まで', hint: 'Endpunkt mit まで.', explanationDe: `AからBまで = von A bis B.`,
      };
    }
    case 'n5-ko-so-a-do': {
      const p = place();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Dieser Ort (${p.de}) ist schön.“`, sentenceBefore: '', sentenceAfter: `${p.ruby}はきれいです。`,
        cue: 'dieser (+ Nomen)', acceptedAnswers: ['この'], acceptedKana: ['この'],
        displayAnswer: 'この', hint: 'Vor einem Nomen steht この.', explanationDe: `この${p.ruby} ist korrekt.`,
      };
    }
    case 'n5-arimasu-imasu': {
      const s = pick(EXISTENCE_SCENARIOS, rng);
      const ans = s.animate ? 'います' : 'あります';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„${s.placeDe} ist/gibt es ${s.subjectDe}.“`, sentenceBefore: `${s.placeRuby}に${s.subjectRuby}が`, sentenceAfter: '。',
        cue: s.animate ? 'existieren (Lebewesen)' : 'existieren (Gegenstand)',
        acceptedAnswers: [ans], acceptedKana: [ans], displayAnswer: ans,
        hint: s.animate ? 'Menschen & Tiere → います.' : 'Dinge & Orte → あります.',
        explanationDe: `${s.subjectRuby} ist ${s.animate ? 'belebt → います' : 'unbelebt → あります'}.`,
      };
    }
    case 'n5-masu-neg': {
      const f = safeFrame('habit');
      const v = conjugateVerb(f.verb, 'masen');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `Verneine höflich: ${f.infinitiveDe}.`, sentenceBefore: objR, sentenceAfter: '。',
        cue: `${f.verb.ruby} → 〜ません`, acceptedAnswers: [v.dict, v.kana], acceptedKana: [v.kana],
        displayAnswer: v.ruby, hint: 'Verb-Stamm + ません.', explanationDe: `${f.verb.ruby} → ${v.ruby}.`,
      };
    }
    case 'n5-mashou': {
      const f = safeFrame('plan');
      const v = conjugateVerb(f.verb, 'mashou');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Lass uns ${f.infinitiveDe}!“`, sentenceBefore: `一緒[いっしょ]に${objR}`, sentenceAfter: '。',
        cue: `${f.verb.ruby} → 〜ましょう`, acceptedAnswers: [v.dict, v.kana], acceptedKana: [v.kana],
        displayAnswer: v.ruby, hint: 'Verb-Stamm + ましょう.', explanationDe: `${f.verb.ruby} → ${v.ruby}.`,
      };
    }
    case 'n5-masen-ka': {
      const f = safeFrame('desirable');
      const v = conjugateVerb(f.verb, 'masen');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `Einladung: „Möchtest du ${f.infinitiveDe}?“`, sentenceBefore: `一緒[いっしょ]に${objR}`, sentenceAfter: 'か。',
        cue: `${f.verb.ruby} → 〜ませんか`, acceptedAnswers: [v.dict, v.kana, `${v.dict}か`, `${v.kana}か`], acceptedKana: [v.kana, `${v.kana}か`],
        displayAnswer: v.ruby, hint: 'Verb-Stamm + ませんか.', explanationDe: `Mit ${v.ruby}か lädst du höflich ein.`,
      };
    }
    case 'n5-ga-but': {
      const a = adjFrame();
      const b = pick(ADJ_FRAMES.filter((x) => x.id !== a.id), rng);
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `Verbinde mit „aber“: ${a.de}, aber ${b.de}.`, sentenceBefore: `${a.adj.ruby}です`, sentenceAfter: `、${b.adj.ruby}です。`,
        cue: 'aber / jedoch', acceptedAnswers: ['が', 'けど'], acceptedKana: ['が', 'けど'],
        displayAnswer: 'が', hint: 'が oder けど.', explanationDe: `が / けど drückt Kontrast aus.`,
      };
    }
    case 'n5-suki-kirai': {
      const p = place();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich mag (${p.de}).“`, sentenceBefore: `${p.ruby}`, sentenceAfter: '好[す]きです。',
        cue: 'Partikel vor 好き', acceptedAnswers: ['が'], acceptedKana: ['が'],
        displayAnswer: 'が', hint: 'Vor 好[す]き/嫌[きら]い steht が.', explanationDe: `${p.ruby}が好[す]きです.`,
      };
    }
    case 'n5-jouzu-heta': {
      const f = safeFrame('skill');
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Er/Sie ist gut in: ${f.infinitiveDe}.“`, sentenceBefore: `${f.verb.ruby}のが`, sentenceAfter: 'です。',
        cue: 'gut / geschickt', acceptedAnswers: ['上手', 'じょうず'], acceptedKana: ['じょうず'],
        displayAnswer: '上手[じょうず]', hint: 'Gegenteil von 下手[へた].', explanationDe: `上手[じょうず] bedeutet „gut in“.`,
      };
    }
    case 'n5-hoshii': {
      const f = safeFrame('desirable');
      const target = f.object ?? { jp: '時間', ruby: '時間[じかん]', reading: 'じかん', de: 'Zeit' };
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich möchte ${target.de} haben.“`, sentenceBefore: `${target.ruby}が`, sentenceAfter: 'です。',
        cue: 'haben wollen', acceptedAnswers: ['ほしい', '欲しい'], acceptedKana: ['ほしい'],
        displayAnswer: 'ほしい', hint: 'Nomen + がほしいです.', explanationDe: `Für Dinge nutzt man ほしい.`,
      };
    }
    case 'n5-yori-no-hou': {
      const c = pick(COMPARISON_PAIRS, rng);
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„${c.bDe} ist ${c.adjDe} als ${c.aDe}.“`, sentenceBefore: `${c.aRuby}`, sentenceAfter: `${c.bRuby}のほうが${c.adjRuby}。`,
        cue: 'als (Vergleich)', acceptedAnswers: ['より'], acceptedKana: ['より'],
        displayAnswer: 'より', hint: 'AよりBのほうが〜.', explanationDe: `${c.aRuby}より = im Vergleich zu ${c.aDe}.`,
      };
    }
    case 'n5-ichiban': {
      const p = place();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich mag (${p.de}) am liebsten.“`, sentenceBefore: `${p.ruby}が`, sentenceAfter: '好[す]きです。',
        cue: 'am meisten', acceptedAnswers: ['一番', 'いちばん'], acceptedKana: ['いちばん'],
        displayAnswer: '一番[いちばん]', hint: 'Superlativ-Wort.', explanationDe: `が一番[いちばん]好[す]きです = am liebsten.`,
      };
    }
    case 'n5-ni-iku': {
      const f = safeFrame('plan');
      const v = conjugateVerb(f.verb, 'masuStem');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich gehe, um zu ${f.infinitiveDe}.“`, sentenceBefore: `${objR}${v.ruby}`, sentenceAfter: '行[い]きます。',
        cue: 'Zweckpartikel', acceptedAnswers: ['に'], acceptedKana: ['に'],
        displayAnswer: 'に', hint: 'Verb-Stamm + に行[い]きます.', explanationDe: `に gibt den Zweck der Bewegung an.`,
      };
    }
    case 'n5-te-kara': {
      const f = safeFrame('habit');
      const v = conjugateVerb(f.verb, 'te');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Nachdem ich: ${f.pastDe}, gehe ich schlafen.“`, sentenceBefore: `${objR}${v.ruby}`, sentenceAfter: '、寝[ね]ます。',
        cue: 'nachdem', acceptedAnswers: ['から'], acceptedKana: ['から'],
        displayAnswer: 'から', hint: 'て-Form + から.', explanationDe: `${v.ruby}から = erst danach.`,
      };
    }
    case 'n5-tari-tari': {
      const a = safeFrame('habit');
      const b = pick(ACTION_FRAMES.filter((x) => x.tags.includes('habit') && x.id !== a.id), rng);
      const va = conjugateVerb(a.verb, 'ta');
      const vb = conjugateVerb(b.verb, 'ta');
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich tue u. a. ${a.infinitiveDe} und ${b.infinitiveDe}.“`, sentenceBefore: `${va.ruby}り、${vb.ruby}`, sentenceAfter: 'します。',
        cue: '〜たり (2. Verb)', acceptedAnswers: ['り'], acceptedKana: ['り'],
        displayAnswer: 'り', hint: 'た-Form + り.', explanationDe: `${va.ruby}り、${vb.ruby}りします.`,
      };
    }
    case 'n5-no-ga-verb': {
      const f = safeFrame('desirable');
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich mag es: ${f.infinitiveDe}.“`, sentenceBefore: `${f.verb.ruby}`, sentenceAfter: 'が好[す]きです。',
        cue: 'Nominalisierer', acceptedAnswers: ['の', 'こと'], acceptedKana: ['の', 'こと'],
        displayAnswer: 'の', hint: 'Verb + の + が好[す]きです.', explanationDe: `の macht das Verb zum Nomen.`,
      };
    }
    case 'n5-plain-to-omou': {
      const a = adjFrame();
      const bodyR = a.adj.adjClass === 'na' ? `${a.adj.ruby}だ` : a.adj.ruby;
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich denke, ${a.subject.de} ist ${a.de}.“`, sentenceBefore: `${a.subject.ruby}は${bodyR}`, sentenceAfter: '思[おも]います。',
        cue: 'Zitatpartikel', acceptedAnswers: ['と'], acceptedKana: ['と'],
        displayAnswer: 'と', hint: 'Grundform + と思[おも]います.', explanationDe: `${bodyR}と思[おも]います.`,
      };
    }
    case 'n5-toki': {
      const t = time();
      const a = adjFrame();
      const mod = a.adj.adjClass === 'na' ? `${a.adj.ruby}な` : a.adj.ruby;
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Wenn ${a.subject.de} ${a.de} ist …“ (${t.de})`, sentenceBefore: `${a.subject.ruby}が${mod}`, sentenceAfter: '、休[やす]みます。',
        cue: 'wenn / als', acceptedAnswers: ['とき', '時'], acceptedKana: ['とき'],
        displayAnswer: 'とき', hint: 'Grundform / な + とき.', explanationDe: `とき gibt den Zeitpunkt an.`,
      };
    }
    case 'n5-dake-shika': {
      const isShika = rng() > 0.5;
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: isShika ? '„Ich habe leider nur 5 Minuten.“' : '„Bitte warte nur 5 Minuten.“',
        sentenceBefore: '五分[ごふん]', sentenceAfter: isShika ? 'ありません。' : '待[ま]ってください。',
        cue: isShika ? 'nur (mit Verneinung)' : 'nur (positiv)',
        acceptedAnswers: [isShika ? 'しか' : 'だけ'], acceptedKana: [isShika ? 'しか' : 'だけ'],
        displayAnswer: isShika ? 'しか' : 'だけ',
        hint: isShika ? 'Bei ありません → しか.' : 'Positiv → だけ.',
        explanationDe: isShika ? 'しか verlangt eine Verneinung.' : 'だけ steht in positiven Sätzen.',
      };
    }
    case 'n4-to-iu': {
      const a = adjFrame();
      const bodyR = a.adj.adjClass === 'na' ? `${a.adj.ruby}だ` : a.adj.ruby;
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Er sagte, ${a.subject.de} ist ${a.de}.“`, sentenceBefore: `${a.subject.ruby}は${bodyR}`, sentenceAfter: '言[い]いました。',
        cue: 'dass (indirekte Rede)', acceptedAnswers: ['と'], acceptedKana: ['と'],
        displayAnswer: 'と', hint: 'Grundform + と言[い]いました.', explanationDe: `と leitet das Zitat ein.`,
      };
    }
    case 'n4-to-conditional': {
      const a = adjFrame();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Immer wenn man hier drückt, passiert es.“ (${a.de})`, sentenceBefore: '春[はる]になる', sentenceAfter: `、${a.adj.ruby}くなります。`,
        cue: 'immer wenn', acceptedAnswers: ['と'], acceptedKana: ['と'],
        displayAnswer: 'と', hint: 'Grundform + と.', explanationDe: `Natürliche Folge mit と.`,
      };
    }
    case 'n4-nagara': {
      const pairs = [
        { a: { dict: '音楽を聞く', ruby: '音楽[おんがく]を聞[き]', kana: 'おんがくをき' }, b: '勉強[べんきょう]します', de: 'Ich lerne, während ich Musik höre.' },
        { a: { dict: 'コーヒーを飲む', ruby: 'コーヒーを飲[の]み', kana: 'こーひーをのみ' }, b: '新聞[しんぶん]を読[よ]みます', de: 'Ich lese Zeitung, während ich Kaffee trinke.' },
        { a: { dict: '歩く', ruby: '歩[ある]き', kana: 'あるき' }, b: '話[はな]します', de: 'Ich spreche beim Gehen.' },
      ];
      const p = pick(pairs, rng);
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: p.de, sentenceBefore: p.a.ruby, sentenceAfter: p.b + '。',
        cue: 'während / gleichzeitig', acceptedAnswers: ['ながら'], acceptedKana: ['ながら'],
        displayAnswer: 'ながら', hint: 'ます-Stamm + ながら.', explanationDe: `ながら verbindet zwei gleichzeitige Handlungen.`,
      };
    }
    case 'n4-yasui-nikui': {
      const f = safeFrame('skill');
      const v = conjugateVerb(f.verb, 'masuStem');
      const isEasy = rng() > 0.4;
      const ans = isEasy ? 'やすい' : 'にくい';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Es ist ${isEasy ? 'leicht' : 'schwer'}, zu ${f.infinitiveDe}.“`, sentenceBefore: `${v.ruby}`, sentenceAfter: 'です。',
        cue: isEasy ? 'leicht zu …' : 'schwer zu …', acceptedAnswers: [ans], acceptedKana: [ans],
        displayAnswer: ans, hint: 'Stamm + やすい / にくい.', explanationDe: `${v.ruby}${ans}です.`,
      };
    }
    case 'n4-sugiru': {
      const a = adjFrame();
      const stem = a.adj.adjClass === 'i' ? a.adj.ruby.slice(0, -1) : a.adj.ruby;
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„${a.subject.de} ist zu ${a.de}.“`, sentenceBefore: `${a.subject.ruby}は${stem}`, sentenceAfter: 'ます。',
        cue: 'zu sehr', acceptedAnswers: ['すぎ', '過ぎ'], acceptedKana: ['すぎ'],
        displayAnswer: 'すぎ', hint: 'Stamm + すぎます.', explanationDe: `Drückt Übermaß aus.`,
      };
    }
    case 'n4-koto-ni-suru': {
      const f = safeFrame('plan');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich habe beschlossen: ${f.infinitiveDe}.“`, sentenceBefore: `${objR}${f.verb.ruby}`, sentenceAfter: '。',
        cue: 'eigene Entscheidung', acceptedAnswers: ['ことにしました', 'ことにします'], acceptedKana: ['ことにしました', 'ことにします'],
        displayAnswer: 'ことにしました', hint: 'Grundform + ことにしました.', explanationDe: `Persönlicher Entschluss.`,
      };
    }
    case 'n4-koto-ni-naru': {
      const f = safeFrame('plan');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Es wurde entschieden: ${f.infinitiveDe}.“`, sentenceBefore: `${objR}${f.verb.ruby}`, sentenceAfter: '。',
        cue: 'äußere Entscheidung', acceptedAnswers: ['ことになりました', 'ことになります'], acceptedKana: ['ことになりました', 'ことになります'],
        displayAnswer: 'ことになりました', hint: 'Grundform + ことになりました.', explanationDe: `Entschluss von außen.`,
      };
    }
    case 'n4-hazu': {
      const a = adjFrame();
      const mod = a.adj.adjClass === 'na' ? `${a.adj.ruby}な` : a.adj.ruby;
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„${a.subject.de} müsste eigentlich ${a.de} sein.“`, sentenceBefore: `${a.subject.ruby}は${mod}`, sentenceAfter: '。',
        cue: 'müsste eigentlich', acceptedAnswers: ['はずです', 'はずだ'], acceptedKana: ['はずです', 'はずだ'],
        displayAnswer: 'はずです', hint: 'Begründete Erwartung.', explanationDe: `${mod}はずです.`,
      };
    }
    case 'n4-kamoshirenai': {
      const a = adjFrame();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„${a.subject.de} ist vielleicht ${a.de}.“`, sentenceBefore: `${a.subject.ruby}は${a.adj.ruby}`, sentenceAfter: '。',
        cue: 'vielleicht', acceptedAnswers: ['かもしれません', 'かもしれない'], acceptedKana: ['かもしれません', 'かもしれない'],
        displayAnswer: 'かもしれません', hint: 'Kein だ vor かもしれません.', explanationDe: `Drückt Unsicherheit aus.`,
      };
    }
    case 'n4-sou-hearsay': {
      const a = adjFrame();
      const bodyR = a.adj.adjClass === 'na' ? `${a.adj.ruby}だ` : a.adj.ruby;
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Man sagt, ${a.subject.de} ist ${a.de}.“`, sentenceBefore: `${a.subject.ruby}は${bodyR}`, sentenceAfter: '。',
        cue: 'Hörensagen', acceptedAnswers: ['そうです', 'そうだ'], acceptedKana: ['そうです', 'そうだ'],
        displayAnswer: 'そうです', hint: 'Grundform + そうです.', explanationDe: `Information aus zweiter Hand.`,
      };
    }
    case 'n4-mitai': {
      const a = adjFrame();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„${a.subject.de} scheint ${a.de} zu sein.“`, sentenceBefore: `${a.subject.ruby}は${a.adj.ruby}`, sentenceAfter: '。',
        cue: 'scheint (Alltag)', acceptedAnswers: ['みたいです', 'みたいだ'], acceptedKana: ['みたいです', 'みたいだ'],
        displayAnswer: 'みたいです', hint: 'Ohne だ + みたいです.', explanationDe: `Alltagsform von ようです.`,
      };
    }
    case 'n4-temo': {
      const f = safeFrame('plan');
      const v = conjugateVerb(f.verb, 'te');
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Selbst wenn ich: ${f.presentDe} …“`, sentenceBefore: `${v.ruby}`, sentenceAfter: '、大丈夫[だいじょうぶ]です。',
        cue: 'selbst wenn', acceptedAnswers: ['も'], acceptedKana: ['も'],
        displayAnswer: 'も', hint: 'て-Form + も.', explanationDe: `${v.ruby}も = auch wenn.`,
      };
    }
    case 'n4-tame-ni': {
      const f = safeFrame('plan');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Um zu ${f.infinitiveDe}, spare ich Geld.“`, sentenceBefore: `${objR}${f.verb.ruby}`, sentenceAfter: '、貯金[ちょきん]しています。',
        cue: 'um zu (Zweck)', acceptedAnswers: ['ために', 'ため'], acceptedKana: ['ために', 'ため'],
        displayAnswer: 'ために', hint: 'Grundform + ために.', explanationDe: `Bewusster Zweck mit ために.`,
      };
    }
    case 'n4-you-ni-purpose': {
      const f = safeFrame('skill');
      const v = conjugateVerb(f.verb, 'potential');
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich übe, damit ich ${f.infinitiveDe} kann.“`, sentenceBefore: `${v.ruby}`, sentenceAfter: '、練習[れんしゅう]します。',
        cue: 'damit (Potential)', acceptedAnswers: ['ように'], acceptedKana: ['ように'],
        displayAnswer: 'ように', hint: 'Potentialform + ように.', explanationDe: `Bei Potential steht immer ように.`,
      };
    }
    case 'n4-ba-hodo': {
      const f = safeFrame('skill');
      const vBa = conjugateVerb(f.verb, 'ba');
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Je mehr man es tut (${f.infinitiveDe}), desto besser.“`, sentenceBefore: `${vBa.ruby}${f.verb.ruby}`, sentenceAfter: '上手[じょうず]になります。',
        cue: 'desto', acceptedAnswers: ['ほど'], acceptedKana: ['ほど'],
        displayAnswer: 'ほど', hint: '〜ば〜ほど.', explanationDe: `${vBa.ruby}${f.verb.ruby}ほど.`,
      };
    }
    case 'n4-te-aru': {
      const f = safeFrame('preparable');
      const v = conjugateVerb(f.verb, 'te');
      const objR = f.object ? `${f.object.ruby}が` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `Absichtlicher Zustand: „Es ist vorbereitet (${f.infinitiveDe}).“`, sentenceBefore: `${objR}${v.ruby}`, sentenceAfter: '。',
        cue: 'て-Form + Zustand', acceptedAnswers: ['あります', 'ある'], acceptedKana: ['あります', 'ある'],
        displayAnswer: 'あります', hint: 'Immer あります.', explanationDe: `${v.ruby}あります drückt einen vorbereiteten Zustand aus.`,
      };
    }
    case 'n4-tokoro': {
      const f = safeFrame('continuous');
      const v = conjugateVerb(f.verb, 'ta');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich habe gerade eben: ${f.pastDe}.“`, sentenceBefore: `今[いま]${objR}${v.ruby}`, sentenceAfter: 'です。',
        cue: 'gerade eben', acceptedAnswers: ['ところ'], acceptedKana: ['ところ'],
        displayAnswer: 'ところ', hint: 'た-Form + ところです.', explanationDe: `${v.ruby}ところです.`,
      };
    }
    case 'n4-bakari': {
      const f = safeFrame('plan');
      const v = conjugateVerb(f.verb, 'ta');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich habe gerade erst: ${f.pastDe}.“`, sentenceBefore: `さっき${objR}${v.ruby}`, sentenceAfter: 'です。',
        cue: 'gerade erst', acceptedAnswers: ['ばかり'], acceptedKana: ['ばかり'],
        displayAnswer: 'ばかり', hint: 'た-Form + ばかりです.', explanationDe: `${v.ruby}ばかりです.`,
      };
    }
    case 'n4-ka-dou-ka': {
      const a = adjFrame();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Ich weiß nicht, ob ${a.subject.de} ${a.de} ist.“`, sentenceBefore: `${a.subject.ruby}が${a.adj.ruby}`, sentenceAfter: '分[わ]かりません。',
        cue: 'ob oder nicht', acceptedAnswers: ['かどうか'], acceptedKana: ['かどうか'],
        displayAnswer: 'かどうか', hint: 'Grundform + かどうか.', explanationDe: `Eingebettete Ja/Nein-Frage.`,
      };
    }
    case 'n4-question-ka': {
      const p = place();
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Bitte sag mir, wo (${p.de}) ist.“`, sentenceBefore: `${p.ruby}がどこにある`, sentenceAfter: '教[おし]えてください。',
        cue: 'Frage-Einbettung', acceptedAnswers: ['か'], acceptedKana: ['か'],
        displayAnswer: 'か', hint: 'W-Frage + か.', explanationDe: `Eingebettete W-Frage.`,
      };
    }
    case 'n4-causative-passive': {
      const s = pick(CAUSATIVE_SCENARIOS, rng);
      const v = conjugateVerb(s.verb, 'causativePassivePast');
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„${s.agentDe} zwang mich: ${s.de}.“`, sentenceBefore: `${s.agentRuby}に${s.objectRuby}`, sentenceAfter: '。',
        cue: `${s.verb.ruby} → Kausativ-Passiv (Verg.)`, acceptedAnswers: [v.dict, v.kana], acceptedKana: [v.kana],
        displayAnswer: v.ruby, hint: 'Ichidan: させられました · Godan: 〜されました.', explanationDe: `${s.verb.ruby} → ${v.ruby}.`,
      };
    }
    case 'n4-garu': {
      const f = safeFrame('desirable');
      const stem = conjugateVerb(f.verb, 'masuStem');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `„Er/Sie möchte: ${f.infinitiveDe}.“`, sentenceBefore: `彼[かれ]は${objR}${stem.ruby}`, sentenceAfter: '。',
        cue: 'たい für 3. Person', acceptedAnswers: ['たがっています', 'たがる'], acceptedKana: ['たがっています', 'たがる'],
        displayAnswer: 'たがっています', hint: '3. Person braucht たがっています.', explanationDe: `Wunsch Dritter: ${stem.ruby}たがっています.`,
      };
    }
    case 'n4-te-itadakemasen-ka': {
      const f = safeFrame('requestable');
      const v = conjugateVerb(f.verb, 'te');
      const objR = f.object ? `${f.object.ruby}${f.particle}` : '';
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `Sehr höflich: „Könnten Sie bitte: ${f.infinitiveDe}?“`, sentenceBefore: `${objR}${v.ruby}`, sentenceAfter: '。',
        cue: 'sehr höfliche Bitte', acceptedAnswers: ['いただけませんか'], acceptedKana: ['いただけませんか'],
        displayAnswer: 'いただけませんか', hint: 'て-Form + いただけませんか.', explanationDe: `Sehr höfliche N4-Bitte.`,
      };
    }
    case 'n4-sonkeigo': {
      const f = safeFrame('habit');
      const v = conjugateVerb(f.verb, 'masuStem');
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `Respektsprache: „Der Lehrer tut es (${f.infinitiveDe}).“`, sentenceBefore: `先生[せんせい]がお${v.ruby}に`, sentenceAfter: '。',
        cue: 'お〜になる', acceptedAnswers: ['なります', 'なりました'], acceptedKana: ['なります', 'なりました'],
        displayAnswer: 'なります', hint: 'Sonkeigo für andere.', explanationDe: `お${v.ruby}になります.`,
      };
    }
    case 'n4-kenjougo': {
      const f = safeFrame('requestable');
      const v = conjugateVerb(f.verb, 'masuStem');
      return {
        id: makeId(grammarId, 'cloze', rng), grammarId, type: 'cloze', isGenerated: true,
        promptDe: `Bescheidenheitssprache: „Ich tue es (${f.infinitiveDe}).“`, sentenceBefore: `私[わたし]がお${v.ruby}`, sentenceAfter: '。',
        cue: 'お〜する (höflich)', acceptedAnswers: ['します', 'いたします'], acceptedKana: ['します', 'いたします'],
        displayAnswer: 'します', hint: 'Kenjougo für sich selbst.', explanationDe: `お${v.ruby}します.`,
      };
    }
    default:
      return null;
  }
}
