import { JlptLevel } from '../types/grammar';
import { ExamPart } from '../data/exam';
import { WordDisplay } from './knownKanjiSync';
import { spaceWords } from './wordSpacing';

/**
 * How the JLPT prints words, read off the official sample booklets of 2018
 * (https://www.jlpt.jp/samples/sample2018/pdf/N5V.pdf, N5G, N5R, N5L and the same for N4):
 *
 * |                       | common kanji | other kanji of the level | rest     |
 * | N5 vocabulary, listening | hiragana  | hiragana                 | hiragana |
 * | N5 grammar, reading   | furigana     | furigana                 | hiragana |
 * | N4 vocabulary         | kanji        | hiragana                 | hiragana |
 * | N4 grammar            | kanji        | furigana                 | furigana |
 * | N4 reading            | kanji        | kanji                    | furigana |
 * | N4 listening          | furigana     | hiragana                 | hiragana |
 *
 * There is no official kanji list, so the sets below follow the common unofficial ones, corrected by the booklets.
 * Words are separated by spaces everywhere except in N4 reading.
 */
const COMMON =
  '一二三四五六七八九十百千万円日月火水木金土年時分半今先週毎午前後間上下左右中外東西南北人男女子父母友' +
  '学校生名本国語車電気山川天雨白大小高長安新古多少何行来出入見聞読書話食飲買休立言会社店元花';
const N5_ONLY = '私帰作寒海静始楽薬曜好家駅近売知教物昼紙机持起朝飯乗屋色町兄';
const N4_READING =
  '私同事自者発地業方場員開手力問代明動京目通理体田主題意不作用度強公持野以思家世正安院心界教文重近考画海売知道' +
  '集別使品計死特始朝運終台広住真有口町料工建空急止送切転研足究楽起着病質待試族銀早映親験英医仕去味写字答夜音注帰' +
  '歌悪図室歩風紙黒春赤青館屋色走秋夏習駅洋旅服夕借曜肉貸堂鳥飯勉冬昼茶弟牛魚兄犬妹姉漢働決定予数寒暑所物林森村';

const common = new Set(COMMON);
const n5 = new Set(COMMON + N5_ONLY);
const n4 = new Set(COMMON + N4_READING);
/** Readings that cannot be guessed from the kanji get furigana although the kanji are easy. */
const IRREGULAR = new Set(['上手', '下手', '大人', '今朝', '今年']);

const READING: ExamPart[] = ['shortText', 'midText', 'infoSearch'];
const LISTENING: ExamPart[] = ['listenTask', 'listenPoint', 'listenUtterance', 'listenResponse'];
const VOCAB: ExamPart[] = ['kanjiReading', 'orthography', 'context', 'paraphrase', 'usage'];

const consistsOf = (word: string, kanji: Set<string>) => [...word].every((ch) => kanji.has(ch));

export function examWordDisplay(level: JlptLevel, part: ExamPart): (word: string) => WordDisplay {
  if (level === 'N5') {
    if (VOCAB.includes(part) || LISTENING.includes(part)) return () => 'hiragana';
    return (word) => (consistsOf(word, n5) ? 'ruby' : 'hiragana');
  }
  if (LISTENING.includes(part)) return (word) => (consistsOf(word, common) ? 'ruby' : 'hiragana');
  if (VOCAB.includes(part)) {
    return (word) => (consistsOf(word, common) && !IRREGULAR.has(word) ? 'known_kanji' : 'hiragana');
  }
  if (READING.includes(part)) {
    return (word) => (consistsOf(word, n4) && !IRREGULAR.has(word) ? 'known_kanji' : 'ruby');
  }
  return (word) => ((consistsOf(word, common) && !IRREGULAR.has(word)) || word === '私' ? 'known_kanji' : 'ruby');
}

export const hasWordSpaces = (level: JlptLevel, part: ExamPart) => !(level === 'N4' && READING.includes(part));

export const examText = (text: string, level: JlptLevel, part: ExamPart) =>
  hasWordSpaces(level, part) ? spaceWords(text) : text;
