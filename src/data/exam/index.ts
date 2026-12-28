import { JlptLevel } from '../../types/grammar';
import { EXAM_N4 } from './examN4';
import { EXAM_N4_MORE } from './examN4More';
import { EXAM_N5 } from './examN5';
import { EXAM_N5_MORE } from './examN5More';
import { ExamPart, ExamQuestion, ExamSection } from './examTypes';
import { generatedLanguage } from './generatedLanguage';
import { generatedListening } from './generatedListening';
import { generatedTexts } from './generatedTexts';

export type { AudioLine, ExamNotice, ExamPart, ExamQuestion, ExamSection } from './examTypes';

export interface ExamPartInfo {
  id: ExamPart;
  section: ExamSection;
  labelJp: string;
  labelDe: string;
  /** Instruction as it is printed in the exam. */
  taskJp: string;
  taskDe: string;
  /** Questions in a simulated exam; 0 = the format does not exist at this level. */
  count: Record<JlptLevel, number>;
}

export const EXAM_PARTS: ExamPartInfo[] = [
  { id: 'kanjiReading', section: 'vocab', labelJp: '漢字読[かんじよ]み', labelDe: 'Kanji lesen', taskJp: '＿＿のことばはひらがなでどう書[か]きますか。', taskDe: 'Wie wird das unterstrichene Wort gelesen?', count: { N5: 7, N4: 7 } },
  { id: 'orthography', section: 'vocab', labelJp: '表記[ひょうき]', labelDe: 'Kanji schreiben', taskJp: '＿＿のことばはどう書[か]きますか。', taskDe: 'Welche Schreibweise ist richtig?', count: { N5: 5, N4: 5 } },
  { id: 'context', section: 'vocab', labelJp: '文脈規定[ぶんみゃくきてい]', labelDe: 'Wort im Satz', taskJp: '（　）に何[なに]を入[い]れますか。', taskDe: 'Welches Wort passt in die Lücke?', count: { N5: 6, N4: 8 } },
  { id: 'paraphrase', section: 'vocab', labelJp: '言[い]い換[か]え', labelDe: 'Umschreibung', taskJp: '＿＿の文[ぶん]とだいたい同[おな]じ意味[いみ]の文[ぶん]はどれですか。', taskDe: 'Welcher Satz bedeutet fast dasselbe?', count: { N5: 3, N4: 4 } },
  { id: 'usage', section: 'vocab', labelJp: '用法[ようほう]', labelDe: 'Wortgebrauch', taskJp: '＿＿のことばの使[つか]い方[かた]でいちばんいいものはどれですか。', taskDe: 'In welchem Satz ist das Wort richtig verwendet?', count: { N5: 0, N4: 4 } },
  { id: 'grammarForm', section: 'grammar', labelJp: '文法形式[ぶんぽうけいしき]の判断[はんだん]', labelDe: 'Grammatikform', taskJp: '（　）に何[なに]を入[い]れますか。', taskDe: 'Welche Form passt in die Lücke?', count: { N5: 9, N4: 13 } },
  { id: 'sentenceOrder', section: 'grammar', labelJp: '文[ぶん]の組[く]み立[た]て', labelDe: 'Satz bauen (★)', taskJp: '★に入[はい]るものはどれですか。', taskDe: 'Bring die vier Teile in die richtige Reihenfolge. Welcher steht beim Stern?', count: { N5: 4, N4: 4 } },
  { id: 'textGrammar', section: 'grammar', labelJp: '文章[ぶんしょう]の文法[ぶんぽう]', labelDe: 'Lücken im Text', taskJp: '文章[ぶんしょう]を読[よ]んで、文章[ぶんしょう]全体[ぜんたい]の意味[いみ]を考[かんが]えて答[こた]えてください。', taskDe: 'Lies den ganzen Text und fülle die Lücken.', count: { N5: 4, N4: 4 } },
  { id: 'shortText', section: 'grammar', labelJp: '内容理解[ないようりかい]（短文[たんぶん]）', labelDe: 'Kurze Texte', taskJp: '文章[ぶんしょう]を読[よ]んで、質問[しつもん]に答[こた]えてください。', taskDe: 'Lies den Text und beantworte die Frage.', count: { N5: 2, N4: 3 } },
  { id: 'midText', section: 'grammar', labelJp: '内容理解[ないようりかい]（中文[ちゅうぶん]）', labelDe: 'Mittellange Texte', taskJp: '文章[ぶんしょう]を読[よ]んで、質問[しつもん]に答[こた]えてください。', taskDe: 'Lies den Text und beantworte die Fragen.', count: { N5: 2, N4: 3 } },
  { id: 'infoSearch', section: 'grammar', labelJp: '情報検索[じょうほうけんさく]', labelDe: 'Aushänge & Pläne', taskJp: 'お知[し]らせを見[み]て、質問[しつもん]に答[こた]えてください。', taskDe: 'Suche die Antwort im Aushang.', count: { N5: 1, N4: 2 } },
  { id: 'listenTask', section: 'listening', labelJp: '課題理解[かだいりかい]', labelDe: 'Was ist zu tun?', taskJp: '質問[しつもん]を聞[き]いてから、話[はなし]を聞[き]いて答[こた]えてください。', taskDe: 'Höre Frage und Gespräch: Was soll die Person tun?', count: { N5: 7, N4: 8 } },
  { id: 'listenPoint', section: 'listening', labelJp: 'ポイント理解[りかい]', labelDe: 'Auf einen Punkt hören', taskJp: '質問[しつもん]を聞[き]いてから、話[はなし]を聞[き]いて答[こた]えてください。', taskDe: 'Höre auf genau die gefragte Einzelheit.', count: { N5: 6, N4: 7 } },
  { id: 'listenUtterance', section: 'listening', labelJp: '発話表現[はつわひょうげん]', labelDe: 'Was sagst du?', taskJp: '絵[え]を見[み]て、質問[しつもん]を聞[き]いてください。何[なん]と言[い]いますか。', taskDe: 'Sieh dir die Szene an. Welcher der drei Sätze passt?', count: { N5: 5, N4: 5 } },
  { id: 'listenResponse', section: 'listening', labelJp: '即時応答[そくじおうとう]', labelDe: 'Schnell antworten', taskJp: '文[ぶん]を聞[き]いて、それに合[あ]う返事[へんじ]を選[えら]んでください。', taskDe: 'Welche der drei Antworten passt?', count: { N5: 6, N4: 8 } },
];

export const EXAM_PART_BY_ID = new Map(EXAM_PARTS.map((p) => [p.id, p]));

export interface ExamSectionInfo {
  id: ExamSection;
  labelJp: string;
  labelDe: string;
  minutes: Record<JlptLevel, number>;
}

export const EXAM_SECTIONS: ExamSectionInfo[] = [
  { id: 'vocab', labelJp: '文字[もじ]・語彙[ごい]', labelDe: 'Wortschatz', minutes: { N5: 20, N4: 25 } },
  { id: 'grammar', labelJp: '文法[ぶんぽう]・読解[どっかい]', labelDe: 'Grammatik & Lesen', minutes: { N5: 40, N4: 55 } },
  { id: 'listening', labelJp: '聴解[ちょうかい]', labelDe: 'Hören', minutes: { N5: 30, N4: 35 } },
];

let pool: ExamQuestion[] | null = null;

/** All written and generated questions; the generated ones are built on first use. */
export function examPool(): ExamQuestion[] {
  pool ??= [
    ...EXAM_N5,
    ...EXAM_N5_MORE,
    ...EXAM_N4,
    ...EXAM_N4_MORE,
    ...generatedLanguage(),
    ...generatedListening(),
    ...generatedTexts(),
  ];
  return pool;
}
