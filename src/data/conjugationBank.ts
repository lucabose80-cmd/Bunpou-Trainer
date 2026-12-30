import { JlptLevel } from '../types/grammar';
import { AdjForm, AdjInput, VerbForm, VerbInput } from '../utils/japaneseConjugator';

export interface ConjugationVerbItem extends VerbInput {
  level: JlptLevel;
  meaningDe: string;
}

export interface ConjugationAdjItem extends AdjInput {
  level: JlptLevel;
  meaningDe: string;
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
];

export const CONJUGATION_ADJS: ConjugationAdjItem[] = [
  { dict: '大きい', kana: 'おおきい', ruby: '大[おお]きい', adjClass: 'i', level: 'N5', meaningDe: 'groß' },
  { dict: '小さい', kana: 'ちいさい', ruby: '小[ちい]さい', adjClass: 'i', level: 'N5', meaningDe: 'klein' },
  { dict: '新しい', kana: 'あたらしい', ruby: '新[あたら]しい', adjClass: 'i', level: 'N5', meaningDe: 'neu' },
  { dict: '高い', kana: 'たかい', ruby: '高[たか]い', adjClass: 'i', level: 'N5', meaningDe: 'teuer / hoch' },
  { dict: '寒い', kana: 'さむい', ruby: '寒[さむ]い', adjClass: 'i', level: 'N5', meaningDe: 'kalt' },
  { dict: 'いい', kana: 'いい', ruby: 'いい', adjClass: 'i', level: 'N5', meaningDe: 'gut (unregelmäßig)' },
  { dict: '静か', kana: 'しずか', ruby: '静[しず]か', adjClass: 'na', level: 'N5', meaningDe: 'ruhig' },
  { dict: '元気', kana: 'げんき', ruby: '元気[げんき]', adjClass: 'na', level: 'N5', meaningDe: 'gesund / munter' },
  { dict: '便利', kana: 'べんり', ruby: '便利[べんり]', adjClass: 'na', level: 'N4', meaningDe: 'praktisch' },
  { dict: '親切', kana: 'しんせつ', ruby: '親切[しんせつ]', adjClass: 'na', level: 'N4', meaningDe: 'freundlich' },
];

export const VERB_FORM_LABELS: { form: VerbForm; labelDe: string; level: JlptLevel }[] = [
  { form: 'masu', labelDe: 'ます-Form (höflich)', level: 'N5' },
  { form: 'te', labelDe: 'て-Form (verbinden / bitte)', level: 'N5' },
  { form: 'nai', labelDe: 'ない-Form (Verneinung)', level: 'N5' },
  { form: 'ta', labelDe: 'た-Form (Vergangenheit)', level: 'N5' },
  { form: 'potential', labelDe: 'Potential (kann …)', level: 'N4' },
  { form: 'ba', labelDe: 'ば-Form (wenn …)', level: 'N4' },
  { form: 'volitional', labelDe: 'Absichtsform (lass uns …)', level: 'N4' },
  { form: 'passive', labelDe: 'Passivform (… wird gemacht)', level: 'N4' },
  { form: 'causative', labelDe: 'Kausativform (… machen lassen)', level: 'N4' },
];

export const ADJ_FORM_LABELS: { form: AdjForm; labelDe: string; level: JlptLevel }[] = [
  { form: 'negative', labelDe: 'Verneinung (nicht …)', level: 'N5' },
  { form: 'past', labelDe: 'Vergangenheit (war …)', level: 'N5' },
  { form: 'adverb', labelDe: 'Adverb-Form', level: 'N4' },
  { form: 'ba', labelDe: 'ば-Form (wenn …)', level: 'N4' },
];
