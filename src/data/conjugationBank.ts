import { JlptLevel } from '../types/grammar';
import { AdjForm, AdjInput, VerbForm, VerbInput } from '../utils/japaneseConjugator';
import type { FormId } from './formLessons';

export interface ConjugationVerbItem extends VerbInput {
  level: JlptLevel;
  meaningDe: string;
  /** Lessons whose forms nobody uses with this verb. */
  skip?: FormId[];
  /** Added to the explanation, for words that are easily mixed up. Ruby allowed. */
  noteDe?: string;
}

export interface ConjugationAdjItem extends AdjInput {
  level: JlptLevel;
  meaningDe: string;
  noteDe?: string;
}

export const CONJUGATION_VERBS: ConjugationVerbItem[] = [
  { dict: '食べる', kana: 'たべる', ruby: '食[た]べる', verbClass: 'ichidan', level: 'N5', meaningDe: 'essen' },
  { dict: '見る', kana: 'みる', ruby: '見[み]る', verbClass: 'ichidan', level: 'N5', meaningDe: 'sehen' },
  { dict: '起きる', kana: 'おきる', ruby: '起[お]きる', verbClass: 'ichidan', level: 'N5', meaningDe: 'aufstehen' },
  { dict: '寝る', kana: 'ねる', ruby: '寝[ね]る', verbClass: 'ichidan', level: 'N5', meaningDe: 'schlafen' },
  { dict: '開ける', kana: 'あける', ruby: '開[あ]ける', verbClass: 'ichidan', level: 'N5', meaningDe: 'öffnen' },
  { dict: '教える', kana: 'おしえる', ruby: '教[おし]える', verbClass: 'ichidan', level: 'N5', meaningDe: 'lehren / zeigen' },
  { dict: '飲む', kana: 'のむ', ruby: '飲[の]む', verbClass: 'godan', level: 'N5', meaningDe: 'trinken' },
  { dict: '読む', kana: 'よむ', ruby: '読[よ]む', verbClass: 'godan', level: 'N5', meaningDe: 'lesen' },
  { dict: '書く', kana: 'かく', ruby: '書[か]く', verbClass: 'godan', level: 'N5', meaningDe: 'schreiben' },
  { dict: '聞く', kana: 'きく', ruby: '聞[き]く', verbClass: 'godan', level: 'N5', meaningDe: 'hören / fragen' },
  { dict: '話す', kana: 'はなす', ruby: '話[はな]す', verbClass: 'godan', level: 'N5', meaningDe: 'sprechen' },
  { dict: '買う', kana: 'かう', ruby: '買[か]う', verbClass: 'godan', level: 'N5', meaningDe: 'kaufen' },
  { dict: '会う', kana: 'あう', ruby: '会[あ]う', verbClass: 'godan', level: 'N5', meaningDe: 'treffen' },
  { dict: '待つ', kana: 'まつ', ruby: '待[ま]つ', verbClass: 'godan', level: 'N5', meaningDe: 'warten' },
  { dict: '行く', kana: 'いく', ruby: '行[い]く', verbClass: 'godan', level: 'N5', meaningDe: 'gehen' },
  { dict: '帰る', kana: 'かえる', ruby: '帰[かえ]る', verbClass: 'godan', level: 'N5', meaningDe: 'heimkehren' },
  { dict: 'する', kana: 'する', ruby: 'する', verbClass: 'suru', level: 'N5', meaningDe: 'machen / tun' },
  { dict: '勉強する', kana: 'べんきょうする', ruby: '勉強[べんきょう]する', verbClass: 'suru', level: 'N5', meaningDe: 'lernen' },
  { dict: '来る', kana: 'くる', ruby: '来[く]る', verbClass: 'kuru', level: 'N5', meaningDe: 'kommen' },
  { dict: '働く', kana: 'はたらく', ruby: '働[はたら]く', verbClass: 'godan', level: 'N4', meaningDe: 'arbeiten' },
  { dict: '泳ぐ', kana: 'およぐ', ruby: '泳[およ]ぐ', verbClass: 'godan', level: 'N4', meaningDe: 'schwimmen' },
  { dict: '忘れる', kana: 'わすれる', ruby: '忘[わす]れる', verbClass: 'ichidan', level: 'N4', meaningDe: 'vergessen' },
  { dict: '調べる', kana: 'しらべる', ruby: '調[しら]べる', verbClass: 'ichidan', level: 'N4', meaningDe: 'nachschlagen / prüfen' },
  { dict: '始める', kana: 'はじめる', ruby: '始[はじ]める', verbClass: 'ichidan', level: 'N4', meaningDe: 'anfangen' },
  { dict: '着る', kana: 'きる', ruby: '着[き]る', verbClass: 'ichidan', level: 'N5', meaningDe: 'anziehen', noteDe: 'Nicht verwechseln: 切[き]る (schneiden) klingt gleich, ist aber ein u-Verb.' },
  { dict: '出る', kana: 'でる', ruby: '出[で]る', verbClass: 'ichidan', level: 'N5', meaningDe: 'hinausgehen' },
  { dict: 'いる', kana: 'いる', ruby: 'いる', verbClass: 'ichidan', level: 'N5', meaningDe: 'da sein (Menschen, Tiere)', skip: ['potential', 'passive', 'causative', 'causativePassive'] },
  { dict: '入る', kana: 'はいる', ruby: '入[はい]る', verbClass: 'godan', level: 'N5', meaningDe: 'hineingehen' },
  { dict: '走る', kana: 'はしる', ruby: '走[はし]る', verbClass: 'godan', level: 'N5', meaningDe: 'laufen / rennen' },
  { dict: '知る', kana: 'しる', ruby: '知[し]る', verbClass: 'godan', level: 'N5', meaningDe: 'wissen / kennen', skip: ['potential', 'volitional', 'causativePassive'] },
  { dict: '切る', kana: 'きる', ruby: '切[き]る', verbClass: 'godan', level: 'N5', meaningDe: 'schneiden', noteDe: 'Nicht verwechseln: 着[き]る (anziehen) klingt gleich, ist aber ein ru-Verb.' },
  { dict: 'ある', kana: 'ある', ruby: 'ある', verbClass: 'godan', level: 'N5', meaningDe: 'es gibt / haben (Dinge)', skip: ['potential', 'volitional', 'passive', 'causative', 'causativePassive'] },
  { dict: '遊ぶ', kana: 'あそぶ', ruby: '遊[あそ]ぶ', verbClass: 'godan', level: 'N5', meaningDe: 'spielen / ausgehen' },
  { dict: '呼ぶ', kana: 'よぶ', ruby: '呼[よ]ぶ', verbClass: 'godan', level: 'N5', meaningDe: 'rufen / einladen' },
  { dict: '死ぬ', kana: 'しぬ', ruby: '死[し]ぬ', verbClass: 'godan', level: 'N5', meaningDe: 'sterben', skip: ['potential', 'volitional', 'passive', 'causative', 'causativePassive'] },
  { dict: '言う', kana: 'いう', ruby: '言[い]う', verbClass: 'godan', level: 'N5', meaningDe: 'sagen' },
  { dict: '習う', kana: 'ならう', ruby: '習[なら]う', verbClass: 'godan', level: 'N5', meaningDe: 'lernen (von jemandem)' },
  { dict: '持つ', kana: 'もつ', ruby: '持[も]つ', verbClass: 'godan', level: 'N5', meaningDe: 'halten / tragen' },
  { dict: '貸す', kana: 'かす', ruby: '貸[か]す', verbClass: 'godan', level: 'N5', meaningDe: 'verleihen' },
  { dict: '作る', kana: 'つくる', ruby: '作[つく]る', verbClass: 'godan', level: 'N5', meaningDe: 'machen / kochen' },
  { dict: '急ぐ', kana: 'いそぐ', ruby: '急[いそ]ぐ', verbClass: 'godan', level: 'N4', meaningDe: 'sich beeilen', skip: ['passive'] },
  { dict: '直す', kana: 'なおす', ruby: '直[なお]す', verbClass: 'godan', level: 'N4', meaningDe: 'reparieren / korrigieren' },
  { dict: '決める', kana: 'きめる', ruby: '決[き]める', verbClass: 'ichidan', level: 'N4', meaningDe: 'entscheiden' },
];

export const CONJUGATION_ADJS: ConjugationAdjItem[] = [
  { dict: '大きい', kana: 'おおきい', ruby: '大[おお]きい', adjClass: 'i', level: 'N5', meaningDe: 'groß' },
  { dict: '小さい', kana: 'ちいさい', ruby: '小[ちい]さい', adjClass: 'i', level: 'N5', meaningDe: 'klein' },
  { dict: '新しい', kana: 'あたらしい', ruby: '新[あたら]しい', adjClass: 'i', level: 'N5', meaningDe: 'neu' },
  { dict: '高い', kana: 'たかい', ruby: '高[たか]い', adjClass: 'i', level: 'N5', meaningDe: 'teuer / hoch' },
  { dict: '寒い', kana: 'さむい', ruby: '寒[さむ]い', adjClass: 'i', level: 'N5', meaningDe: 'kalt' },
  { dict: 'いい', kana: 'いい', ruby: 'いい', adjClass: 'i', level: 'N5', meaningDe: 'gut' },
  { dict: '静か', kana: 'しずか', ruby: '静[しず]か', adjClass: 'na', level: 'N5', meaningDe: 'ruhig' },
  { dict: '元気', kana: 'げんき', ruby: '元気[げんき]', adjClass: 'na', level: 'N5', meaningDe: 'gesund / munter' },
  { dict: '便利', kana: 'べんり', ruby: '便利[べんり]', adjClass: 'na', level: 'N4', meaningDe: 'praktisch' },
  { dict: '親切', kana: 'しんせつ', ruby: '親切[しんせつ]', adjClass: 'na', level: 'N4', meaningDe: 'freundlich' },
  { dict: '忙しい', kana: 'いそがしい', ruby: '忙[いそが]しい', adjClass: 'i', level: 'N5', meaningDe: 'beschäftigt' },
  { dict: '可愛い', kana: 'かわいい', ruby: '可愛[かわい]い', adjClass: 'i', level: 'N5', meaningDe: 'süß / niedlich', noteDe: 'Mit いい (gut) hat das Wort nichts zu tun, es wird ganz normal gebeugt.' },
  { dict: 'きれい', kana: 'きれい', ruby: 'きれい', adjClass: 'na', level: 'N5', meaningDe: 'schön / sauber' },
  { dict: '嫌い', kana: 'きらい', ruby: '嫌[きら]い', adjClass: 'na', level: 'N5', meaningDe: 'nicht mögen' },
  { dict: '有名', kana: 'ゆうめい', ruby: '有名[ゆうめい]', adjClass: 'na', level: 'N5', meaningDe: 'berühmt' },
  { dict: '暇', kana: 'ひま', ruby: '暇[ひま]', adjClass: 'na', level: 'N5', meaningDe: 'frei / unbeschäftigt' },
];

export interface FormLabel<F> {
  form: F;
  /** Lesson that explains the form; its level and progress count here as well. */
  lesson: FormId;
  labelDe: string;
}

export const VERB_FORM_LABELS: FormLabel<VerbForm>[] = [
  { form: 'masu', lesson: 'masu', labelDe: 'ます-Form (höflich)' },
  { form: 'masen', lesson: 'masu', labelDe: 'höfliche Verneinung (nicht …)' },
  { form: 'mashita', lesson: 'masu', labelDe: 'höfliche Vergangenheit' },
  { form: 'masendeshita', lesson: 'masu', labelDe: 'höfliche Vergangenheit, verneint' },
  { form: 'te', lesson: 'te', labelDe: 'て-Form (verbinden / bitte)' },
  { form: 'nai', lesson: 'nai', labelDe: 'ない-Form (einfache Verneinung)' },
  { form: 'nakatta', lesson: 'nai', labelDe: 'einfache Vergangenheit, verneint' },
  { form: 'nakute', lesson: 'nai', labelDe: 'なくて-Form (und nicht …)' },
  { form: 'ta', lesson: 'ta', labelDe: 'た-Form (einfache Vergangenheit)' },
  { form: 'potential', lesson: 'potential', labelDe: 'Potentialform (kann …)' },
  { form: 'volitional', lesson: 'volitional', labelDe: 'Absichtsform (lass uns …)' },
  { form: 'ba', lesson: 'ba', labelDe: 'ば-Form (wenn …)' },
  { form: 'nakereba', lesson: 'ba', labelDe: 'verneinte ば-Form (wenn nicht …)' },
  { form: 'passive', lesson: 'passive', labelDe: 'Passivform (… wird gemacht)' },
  { form: 'causative', lesson: 'causative', labelDe: 'Kausativform (… machen lassen)' },
  { form: 'causativePassive', lesson: 'causativePassive', labelDe: 'Kausativ-Passiv-Form (gezwungen werden)' },
];

export const ADJ_FORM_LABELS: FormLabel<AdjForm>[] = [
  { form: 'negative', lesson: 'adj', labelDe: 'Verneinung (nicht …)' },
  { form: 'past', lesson: 'adj', labelDe: 'Vergangenheit (war …)' },
  { form: 'pastNegative', lesson: 'adj', labelDe: 'verneinte Vergangenheit (war nicht …)' },
  { form: 'te', lesson: 'adj', labelDe: 'て-Form (… und …)' },
  { form: 'adverb', lesson: 'adj', labelDe: 'Adverb-Form' },
  { form: 'ba', lesson: 'ba', labelDe: 'Bedingung (wenn …)' },
];
