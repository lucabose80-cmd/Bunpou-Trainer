import { Exercise, GrammarCategory, GrammarCategoryId, GrammarPoint } from '../types/grammar';
import { JLPT_EXERCISES, JLPT_GRAMMAR } from './grammarJlpt';
import { N4_EXERCISES, N4_GRAMMAR } from './grammarN4';
import { N4_EXERCISES_EXTRA, N4_GRAMMAR_EXTRA } from './grammarN4Extra';
import { N5_EXERCISES, N5_GRAMMAR } from './grammarN5';
import { N5_EXERCISES_EXTRA, N5_GRAMMAR_EXTRA } from './grammarN5Extra';

export const GRAMMAR_CATEGORIES: GrammarCategory[] = [
  {
    id: 'particles',
    labelDe: 'Partikeln',
    labelJp: '助詞[じょし]',
    descriptionDe: 'は vs が, に vs で, を & へ sicher unterscheiden',
  },
  {
    id: 'verbs',
    labelDe: 'Verbformen',
    labelJp: '動詞[どうし]',
    descriptionDe: 'て-Form, Potential, Passiv, Kausativ & Entwicklung',
  },
  {
    id: 'requests',
    labelDe: 'Bitten & Regeln',
    labelJp: '依頼[いらい]・義務[ぎむ]',
    descriptionDe: 'Erlaubnis, Verbote, Pflichten und höfliche Bitten',
  },
  {
    id: 'reasons',
    labelDe: 'Gründe & Kontrast',
    labelJp: '理由[りゆう]・逆接[ぎゃくせつ]',
    descriptionDe: 'から, ので, のに und mehrere Gründe mit し',
  },
  {
    id: 'conditions',
    labelDe: 'Zeit & Bedingungen',
    labelJp: '条件[じょうけん]・時間[じかん]',
    descriptionDe: '前[まえ]に, あとで, たら, ば und なら sicher anwenden',
  },
  {
    id: 'nuance',
    labelDe: 'Ausdruck & Nuancen',
    labelJp: '表現[ひょうげん]',
    descriptionDe: 'Wünsche, Vermutungen, Ausprobieren & Gefälligkeiten',
  },
];

const GENKI_GRAMMAR_ORDER: string[] = [
  // === Genki I (N5: Lektion 1–12) ===
  'n5-desu-janai', 'n5-ka-question', 'n5-no-possession', 'n5-mo',
  'n5-ko-so-a-do', 'n5-wo-kudasai', 'n5-wa-ga', 'n5-deshita', 'n5-ne-yo',
  'n5-wo-e', 'n5-masu-past', 'n5-masu-neg', 'n5-masen-ka', 'n5-mashou',
  'n5-arimasu-imasu', 'n5-ni-de', 'n5-to-ya', 'n5-counters', 'n5-kara-made',
  'n5-adj-i-na', 'n5-suki-kirai', 'n5-jouzu-heta', 'n5-ga-but', 'n5-amari-zenzen',
  'n5-te-form', 'n5-te-kudasai', 'n5-te-mo-ii', 'n5-te-wa-ikenai', 'n5-kara',
  'n5-te-iru', 'n5-mou-mada', 'n5-ni-iku', 'n5-te-kara', 'n5-dake-shika',
  'n5-nai-de-kudasai', 'n5-no-ga-verb', 'n5-plain-to-omou', 'n5-noun-modifier',
  'n5-yori-no-hou', 'n5-ichiban', 'n5-mae-ato', 'n5-toki', 'n5-n-desu',
  'n5-hoshii', 'n5-tai', 'n5-tsumori', 'n5-naru',
  'n5-tari-tari', 'n5-ta-koto-ga-aru', 'n5-koto-ga-dekiru',
  'n5-hou-ga-ii', 'n5-deshou',

  // === Genki II (N4: Lektion 13–23) ===
  'n4-potential', 'n4-jidoushi-tadoushi', 'n4-ku-suru', 'n4-shi', 'n4-sou-appearance', 'n4-te-miru', 'n4-nara',
  'n4-ageru-morau-kureru', 'n4-kamoshirenai', 'n4-garu',
  'n4-volitional', 'n4-te-oku', 'n4-te-iku-kuru', 'n4-hajimeru-owaru', 'n4-kata', 'n4-nakereba-naranai', 'n4-nakute-mo-ii', 'n4-naide-nakute', 'n4-yotei-hitsuyou',
  'n4-te-itadakemasen-ka', 'n4-to-iu', 'n4-ni-tsuite', 'n4-te-aru', 'n4-tokoro', 'n4-bakari',
  'n4-sou-hearsay', 'n4-tara', 'n4-tara-dou', 'n4-to-conditional', 'n4-temo', 'n4-node', 'n4-noni',
  'n4-te-shimau', 'n4-nagara', 'n4-aida', 'n4-made-ni', 'n4-mama', 'n4-yasui-nikui', 'n4-sugiru', 'n4-toka-sa', 'n4-ga-suru', 'n4-mitai', 'n4-you-ni-mitai-ni', 'n4-ru-koto-ga-aru',
  'n4-koto-ni-suru', 'n4-koto-ni-naru', 'n4-you-ni-naru', 'n4-you-ni-suru',
  'n4-tame-ni', 'n4-you-ni-purpose', 'n4-hazu', 'n4-hazu-ga-nai', 'n4-rashii-youda', 'n4-ka-dou-ka', 'n4-question-ka',
  'n4-ba', 'n4-baai', 'n4-ba-hodo', 'n4-passive',
  'n4-causative', 'n4-causative-passive', 'n4-te-hoshii', 'n4-nasai',
  'n4-sonkeigo', 'n4-kenjougo', 'n4-o-kudasai', 'n4-kudasaru-itadaku',
];

const orderIndex = new Map<string, number>(GENKI_GRAMMAR_ORDER.map((id, i) => [id, i]));
const rawGrammar: GrammarPoint[] = [
  ...N5_GRAMMAR,
  ...N5_GRAMMAR_EXTRA,
  ...N4_GRAMMAR,
  ...N4_GRAMMAR_EXTRA,
  ...JLPT_GRAMMAR,
];

export const GRAMMAR_POINTS: GrammarPoint[] = [...rawGrammar].sort(
  (a, b) => (orderIndex.get(a.id) ?? 999) - (orderIndex.get(b.id) ?? 999),
);
export const EXERCISES: Exercise[] = [
  ...N5_EXERCISES,
  ...N5_EXERCISES_EXTRA,
  ...N4_EXERCISES,
  ...N4_EXERCISES_EXTRA,
  ...JLPT_EXERCISES,
];

export const GRAMMAR_BY_ID = new Map<string, GrammarPoint>(
  GRAMMAR_POINTS.map((gp) => [gp.id, gp]),
);

export const CATEGORY_BY_ID = new Map<GrammarCategoryId, GrammarCategory>(
  GRAMMAR_CATEGORIES.map((c) => [c.id, c]),
);

export function getGrammarById(id: string): GrammarPoint | undefined {
  return GRAMMAR_BY_ID.get(id);
}

export function getExercisesByGrammarId(grammarId: string): Exercise[] {
  return EXERCISES.filter((ex) => ex.grammarId === grammarId);
}
