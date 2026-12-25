import {
  ACTION_FRAMES,
  ActionFrame,
  ActionTag,
  ADJ_FRAMES,
  AdjFrame,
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
    cue: (f) => `${f.verb.dict} → Vergangenheit (höflich)`,
    hint: '〜ます wird in der Vergangenheit zu 〜ました.',
    explanation: (f, v) => `Die höfliche Vergangenheitsform von ${f.verb.dict} ist ${v}.`,
  },
  'n5-te-iru': {
    form: 'te',
    requiredTag: 'continuous',
    suffixDict: 'います',
    suffixKana: 'います',
    suffixRuby: 'います',
    deLabel: (f) => `Ich ${f.presentDe} gerade.`,
    cue: (f) => `${f.verb.dict} → Verlaufsform (höflich)`,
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
    cue: (f) => `${f.verb.dict} → höfliche Bitte`,
    hint: 'て-Form + ください.',
    explanation: (f, v) => `Aus der て-Form von ${f.verb.dict} entsteht mit ください eine höfliche Bitte: ${v}ください.`,
  },
  'n5-te-mo-ii': {
    form: 'te',
    requiredTag: 'requestable',
    suffixDict: 'もいいですか',
    suffixKana: 'もいいですか',
    suffixRuby: 'もいいですか',
    deLabel: (f) => `Darf ich ${f.infinitiveDe}?`,
    cue: (f) => `${f.verb.dict} → Erlaubnis fragen`,
    hint: 'て-Form + もいいですか.',
    explanation: (f, v) => `Mit ${v}もいいですか fragst du höflich um Erlaubnis (${f.verb.dict}).`,
  },
  'n5-te-wa-ikenai': {
    form: 'te',
    requiredTag: 'prohibitable',
    suffixDict: 'はいけません',
    suffixKana: 'はいけません',
    suffixRuby: 'はいけません',
    deLabel: (f) => `Man darf hier nicht ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.dict} → Verbot (höflich)`,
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
    cue: (f) => `${f.verb.dict} → Wunschform`,
    hint: 'Verb-Stamm + たいです.',
    explanation: (f, v) => `Der ます-Stamm von ${f.verb.dict} + たいです ergibt ${v}たいです.`,
  },
  'n5-nai-de-kudasai': {
    form: 'nai',
    requiredTag: 'prohibitable',
    suffixDict: 'でください',
    suffixKana: 'でください',
    suffixRuby: 'でください',
    deLabel: (f) => `Bitte nicht ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.dict} → verneinte Bitte`,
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
    cue: (f) => `${f.verb.dict} → können (N5-Form)`,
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
    cue: (f) => `${f.verb.dict} → Erfahrung`,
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
    cue: (f) => `${f.verb.dict} → Ratschlag`,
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
    cue: (f) => `${f.verb.dict} → feste Absicht`,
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
    cue: (f) => `${f.verb.dict} → Potentialform (höflich)`,
    hint: 'Ichidan: 〜られる · Godan: e-Reihe + ます.',
    explanation: (f, v) => `Die höfliche Potentialform von ${f.verb.dict} lautet ${v}.`,
  },
  'n4-nakereba-naranai': {
    form: 'nakereba',
    requiredTag: 'must',
    suffixDict: 'なりません',
    suffixKana: 'なりません',
    suffixRuby: 'なりません',
    deLabel: (f) => `Ich muss ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.dict} → Pflicht`,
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
    cue: (f) => `${f.verb.dict} → keine Pflicht`,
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
    cue: (f) => `${f.verb.dict} → ausprobieren`,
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
    cue: (f) => `${f.verb.dict} → Versehen / Bedauern`,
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
    cue: (f) => `${f.verb.dict} → Vorbereitung`,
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
    cue: (f) => `${f.verb.dict} → Entwicklung einer Fähigkeit`,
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
    cue: (f) => `${f.verb.dict} → bewusste Gewohnheit`,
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
    cue: (f) => `${f.verb.dict} → Volitional + と思います`,
    hint: 'Volitional-Form + と思います.',
    explanation: (_f, v) => `Mit ${v}と思います drückst du eine Absicht aus.`,
  },
  'n4-causative': {
    form: 'causativeTe',
    requiredTag: 'desirable',
    suffixDict: 'ください',
    suffixKana: 'ください',
    suffixRuby: 'ください',
    deLabel: (f) => `Bitte lass mich ${f.infinitiveDe}.`,
    cue: (f) => `${f.verb.dict} → Kausativ + ください`,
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
        explanationDe: `Die Verneinung von ${frame.adj.dict} lautet ${neg.dict}.`,
      };
    }
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Verneine das Adjektiv „${frame.de}“ (${frame.adj.dict}).`,
      sentenceBefore: `${frame.subject.ruby}は`,
      sentenceAfter: 'です。',
      cue: `${frame.adj.dict} → nicht ${frame.de}`,
      acceptedAnswers: [neg.dict, neg.kana],
      acceptedKana: [neg.kana],
      displayAnswer: neg.ruby,
      hint: frame.adj.adjClass === 'i' ? 'Ersetze い durch くない.' : 'Hänge じゃない an.',
      explanationDe: `${frame.adj.dict} ist ein ${frame.adj.adjClass}-Adjektiv → ${neg.dict}.`,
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
      cue: `${frame.adj.dict} → vor なりました`,
      acceptedAnswers: [adv.dict, adv.kana],
      acceptedKana: [adv.kana],
      displayAnswer: adv.ruby,
      hint: frame.adj.adjClass === 'i' ? 'い-Adjektiv + なる → 〜くなる.' : 'な-Adjektiv + なる → 〜になる.',
      explanationDe: `${frame.adj.dict} wird vor なりました zu ${adv.dict}.`,
    };
  }

  if (grammarId === 'n4-ba') {
    const ba = conjugateAdj(frame.adj, 'ba');
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Setze „${frame.de}“ (${frame.adj.dict}) in die ば-Form.`,
      sentenceBefore: `${frame.subject.ruby}が`,
      sentenceAfter: '、助[たす]かります。',
      cue: `${frame.adj.dict} → wenn es ${frame.de} ist`,
      acceptedAnswers: [ba.dict, ba.kana],
      acceptedKana: [ba.kana],
      displayAnswer: ba.ruby,
      hint: frame.adj.adjClass === 'i' ? 'い → ければ.' : 'な-Adjektiv → なら.',
      explanationDe: `${frame.adj.dict} → ${ba.dict}.`,
    };
  }

  if (grammarId === 'n4-tara') {
    const tara = conjugateAdj(frame.adj, 'tara');
    return {
      id: makeId(grammarId, 'cloze', rng),
      grammarId,
      type: 'cloze',
      isGenerated: true,
      promptDe: `Setze „${frame.de}“ (${frame.adj.dict}) in die たら-Form.`,
      sentenceBefore: `${frame.subject.ruby}が`,
      sentenceAfter: '、行[い]きます。',
      cue: `${frame.adj.dict} → たら-Form`,
      acceptedAnswers: [tara.dict, tara.kana],
      acceptedKana: [tara.kana],
      displayAnswer: tara.ruby,
      hint: frame.adj.adjClass === 'i' ? 'い → かったら.' : 'な-Adjektiv → だったら.',
      explanationDe: `${frame.adj.dict} → ${tara.dict}.`,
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
      cue: `${frame.adj.dict} → sieht ... aus`,
      acceptedAnswers: [sou.dict, sou.kana],
      acceptedKana: [sou.kana],
      displayAnswer: sou.ruby,
      hint: frame.adj.dict === 'いい' ? 'Ausnahme bei いい: よさそう!' : 'い fällt weg vor そう.',
      explanationDe: `${frame.adj.dict} → ${sou.dict} („sieht ${frame.de} aus“).`,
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
      cue: `${frame.adj.dict} + obwohl`,
      acceptedAnswers: [noni.dict, noni.kana],
      acceptedKana: [noni.kana],
      displayAnswer: noni.ruby,
      hint: frame.adj.adjClass === 'na' ? 'な-Adjektiv braucht なのに!' : 'い-Adjektiv + のに.',
      explanationDe: `${frame.adj.dict} → ${noni.dict}.`,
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
      cue: `${frame.adj.dict} + da/weil`,
      acceptedAnswers: [node.dict, node.kana],
      acceptedKana: [node.kana],
      displayAnswer: node.ruby,
      hint: frame.adj.adjClass === 'na' ? 'な-Adjektiv braucht なので!' : 'い-Adjektiv + ので.',
      explanationDe: `${frame.adj.dict} → ${node.dict}.`,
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
      cue: `${frame.adj.dict} + し`,
      acceptedAnswers: [shiForm, shiKana],
      acceptedKana: [shiKana],
      displayAnswer: frame.adj.adjClass === 'na' ? `${frame.adj.ruby}だし` : `${frame.adj.ruby}し`,
      hint: frame.adj.adjClass === 'na' ? 'な-Adjektiv braucht だし!' : 'い-Adjektiv + し.',
      explanationDe: `Richtige Verbindung vor し: ${shiForm}.`,
    };
  }

  const suffix =
    grammarId === 'n4-rashii-youda'
      ? { d: 'らしいです', k: 'らしいです', label: 'Es heißt, ...' }
      : grammarId === 'n5-kara'
        ? { d: 'から', k: 'から', label: 'Weil ...' }
        : { d: 'でしょう', k: 'でしょう', label: 'wohl' };
  const ansD = frame.adj.dict + (frame.adj.adjClass === 'na' && grammarId === 'n5-kara' ? 'だ' : '') + suffix.d;
  const ansK = frame.adj.kana + (frame.adj.adjClass === 'na' && grammarId === 'n5-kara' ? 'だ' : '') + suffix.k;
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
    displayAnswer: `${frame.subject.ruby}は${frame.adj.ruby}${suffix.d}`,
    hint: `Verbinde ${frame.adj.dict} mit ${suffix.d}.`,
    explanationDe: `${frame.subject.jp}は${ansD}.`,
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
      cue: `${s.verb.dict} → Passiv (Vergangenheit, höflich)`,
      acceptedAnswers: [v.dict, v.kana],
      acceptedKana: [v.kana],
      displayAnswer: v.ruby,
      hint: 'Ichidan: 〜られました · Godan: a-Reihe + れました.',
      explanationDe: `Der Handelnde (${s.agentJp}) steht im Passiv mit に: ${s.agentJp}に${v.dict}.`,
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
      cue: `${f.verb.dict} → て-Form vor くれました`,
      acceptedAnswers: [v.dict, v.kana],
      acceptedKana: [v.kana],
      displayAnswer: `${v.ruby}くれました`,
      hint: 'Wenn jemand etwas netterweise für dich tut: て-Form + くれました.',
      explanationDe: `${f.giverJp}が${f.objectJp}${v.dict}くれました.`,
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
        explanationDe: `Da ${action.verb.dict} eine aktive Handlung ist, markiert で den Ort (${place.jp}で).`,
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
        explanationDe: `を markiert das direkte Objekt (${action.object!.jp}).`,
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
      cue: `${f.verb.dict} → ${isBefore ? 'vor 前に' : 'vor あとで'}`,
      acceptedAnswers: [v.dict, v.kana],
      acceptedKana: [v.kana],
      displayAnswer: v.ruby,
      hint: isBefore ? 'Vor 前に steht immer die Wörterbuchform!' : 'Vor あとで steht immer die た-Form!',
      explanationDe: `${f.verb.dict} → ${v.dict} ${isBefore ? '前に' : 'あとで'}.`,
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
      promptDe: `Setze ${f.verb.dict} in die て-Form.`,
      sentenceBefore: `${f.object ? f.object.ruby + f.particle : ''}`,
      sentenceAfter: '、帰[かえ]ります。',
      cue: `${f.verb.dict} → て-Form`,
      acceptedAnswers: [v.dict, v.kana],
      acceptedKana: [v.kana],
      displayAnswer: v.ruby,
      hint: 'Verbinde zwei Handlungen mit der て-Form.',
      explanationDe: `Die て-Form von ${f.verb.dict} lautet ${v.dict}.`,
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
      explanationDe: `${p.jp}なら greift das Thema direkt aus dem Kontext auf.`,
    };
  }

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
      explanationDe: spec.explanation(frame, phrase.verb.dict),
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
      explanationDe: spec.explanation(frame, phrase.verb.dict),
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
    explanationDe: spec.explanation(frame, phrase.verb.dict),
  };
}
