import { Exercise, GrammarCategory, GrammarCategoryId, GrammarPoint } from '../types/grammar';
import { N4_EXERCISES, N4_GRAMMAR } from './grammarN4';
import { N5_EXERCISES, N5_GRAMMAR } from './grammarN5';

export const GRAMMAR_CATEGORIES: GrammarCategory[] = [
  {
    id: 'particles',
    labelDe: 'Partikeln',
    labelJp: '助詞',
    descriptionDe: 'は vs が, に vs で, を & へ sicher unterscheiden',
  },
  {
    id: 'verbs',
    labelDe: 'Verbformen',
    labelJp: '動詞',
    descriptionDe: 'て-Form, Potential, Passiv, Kausativ & Entwicklung',
  },
  {
    id: 'requests',
    labelDe: 'Bitten & Regeln',
    labelJp: '依頼・義務',
    descriptionDe: 'Erlaubnis, Verbote, Pflichten und höfliche Bitten',
  },
  {
    id: 'reasons',
    labelDe: 'Gründe & Kontrast',
    labelJp: '理由・逆接',
    descriptionDe: 'から, ので, のに und mehrere Gründe mit し',
  },
  {
    id: 'conditions',
    labelDe: 'Zeit & Bedingungen',
    labelJp: '条件・時間',
    descriptionDe: '前に, あとで, たら, ば und なら sicher anwenden',
  },
  {
    id: 'nuance',
    labelDe: 'Ausdruck & Nuancen',
    labelJp: '表現',
    descriptionDe: 'Wünsche, Vermutungen, Ausprobieren & Gefälligkeiten',
  },
];

export const GRAMMAR_POINTS: GrammarPoint[] = [...N5_GRAMMAR, ...N4_GRAMMAR];
export const EXERCISES: Exercise[] = [...N5_EXERCISES, ...N4_EXERCISES];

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
