import { JlptLevel } from '../../types/grammar';
import { createRandom, seedFrom, shuffle } from '../../utils/random';
import { stripRuby } from '../../utils/rubyParser';
import { ExamNotice, ExamPart, ExamQuestion } from './examTypes';

/**
 * Tools for exam questions that are put together from slots. A template only combines words that
 * make sense in every combination, and works out the answer from the same values as the text.
 */

export interface Pick {
  one: <T>(items: readonly T[]) => T;
  /** `count` different items in random order. */
  some: <T>(items: readonly T[], count: number) => T[];
}

export interface GeneratedItem {
  prompt: string;
  /** The first choice is right; doubles are dropped and four are kept. */
  choices: string[];
  explanationDe: string;
}

export interface GeneratedText {
  passage?: string;
  notice?: ExamNotice;
  /** For conversations: who is talking, then the lines `F:…` / `M:…`. */
  situation?: string;
  lines?: string[];
  items: GeneratedItem[];
}

/** Builds up to `count` different versions of one template; the same ones on every start. */
export function versions(
  level: JlptLevel,
  part: ExamPart,
  template: string,
  count: number,
  build: (pick: Pick) => GeneratedText | null,
): ExamQuestion[] {
  const result: ExamQuestion[] = [];
  const seen = new Set<string>();
  for (let attempt = 0; attempt < count * 6 && seen.size < count; attempt += 1) {
    const random = createRandom(seedFrom(`${level}-${template}-${attempt}`));
    const pick: Pick = {
      one: (items) => items[Math.floor(random() * items.length)],
      some: (items, n) => shuffle(items, random).slice(0, n),
    };
    const text = build(pick);
    const key = JSON.stringify(text);
    if (!text || seen.has(key)) continue;
    const items = text.items.map((item) => ({ ...item, choices: [...new Set(item.choices)].slice(0, 4) }));
    if (items.some((item) => item.choices.length < 4)) continue;
    seen.add(key);
    const groupId = `gen-${level}-${template}-${attempt}`;
    items.forEach((item, i) => {
      result.push({
        ...item,
        id: `${groupId}-${i + 1}`,
        level,
        part,
        groupId,
        topics: [`t:${template}`],
        passage: text.passage,
        notice: text.notice,
        audio: text.lines && [
          { voice: 'N', jp: `${text.situation}${item.prompt}` },
          ...text.lines.map((line) => ({ voice: line[0] as 'F' | 'M', jp: line.slice(2) })),
          { voice: 'N', jp: item.prompt },
        ],
      });
    });
  }
  return result;
}

// ---------------------------------------------------------------- numbers, times and dates

const DIGITS = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
const KANJI = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const HUNDREDS = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
const THOUSANDS = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];

function number(n: number): [kanji: string, kana: string] {
  const [t, h, z, e] = [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
  const unit = (digit: number, sign: string) => (digit === 0 ? '' : `${digit === 1 ? '' : KANJI[digit]}${sign}`);
  return [
    unit(t, '千') + unit(h, '百') + unit(z, '十') + KANJI[e],
    THOUSANDS[t] + HUNDREDS[h] + (z === 0 ? '' : `${z === 1 ? '' : DIGITS[z]}じゅう`) + DIGITS[e],
  ];
}

/** Spoken price: 千五百円[せんごひゃくえん]. */
export function spokenYen(n: number): string {
  const [kanji, kana] = number(n);
  return `${kanji}円[${kana.replace(/よん$/, 'よ')}えん]`;
}
/** Printed price: 1,500円[えん]. */
export const printedYen = (n: number) => `${n.toLocaleString('en-US')}円[えん]`;

const HOURS = ['', 'いち', 'に', 'さん', 'よ', 'ご', 'ろく', 'しち', 'はち', 'く', 'じゅう', 'じゅういち', 'じゅうに'];
const HOUR_KANJI = [...KANJI, '十', '十一', '十二'];

/** 9.5 → 九時半[くじはん]; afternoon hours are spoken as 1 to 12. */
export function spokenTime(time: number): string {
  const hour = Math.floor(time) > 12 ? Math.floor(time) - 12 : Math.floor(time);
  const half = time % 1 !== 0;
  return `${HOUR_KANJI[hour]}時${half ? '半' : ''}[${HOURS[hour]}じ${half ? 'はん' : ''}]`;
}
/** 9.5 → 9:30. */
export const printedTime = (time: number) => `${Math.floor(time)}:${String(Math.round((time % 1) * 60)).padStart(2, '0')}`;

/** Minutes from 5 to 95 in steps of five. */
export function minutes(n: number): string {
  if (n === 60) return '一時間[いちじかん]';
  if (n > 60) return `一時間[いちじかん]${minutes(n - 60)}`;
  const [kanji, kana] = number(n);
  return `${kanji}分[${n % 10 === 0 ? `${kana.slice(0, -2)}ゅっぷん` : `${kana}ふん`}]`;
}

export const WEEKDAYS = ['月曜日[げつようび]', '火曜日[かようび]', '水曜日[すいようび]', '木曜日[もくようび]', '金曜日[きんようび]', '土曜日[どようび]', '日曜日[にちようび]'];

export const PEOPLE = ['', '一人[ひとり]', '二人[ふたり]', '三人[さんにん]', '四人[よにん]', '五人[ごにん]', '六人[ろくにん]', '七人[しちにん]', '八人[はちにん]'];
export const THINGS = ['', '一[ひと]つ', '二[ふた]つ', '三[みっ]つ', '四[よっ]つ', '五[いつ]つ', '六[むっ]つ'];

export const MONTHS = ['', '一月[いちがつ]', '二月[にがつ]', '三月[さんがつ]', '四月[しがつ]', '五月[ごがつ]', '六月[ろくがつ]', '七月[しちがつ]', '八月[はちがつ]', '九月[くがつ]', '十月[じゅうがつ]', '十一月[じゅういちがつ]', '十二月[じゅうにがつ]'];
/** The days of a month that are easily confused. */
export const DAYS: Record<number, string> = {
  1: '一日[ついたち]',
  2: '二日[ふつか]',
  3: '三日[みっか]',
  4: '四日[よっか]',
  5: '五日[いつか]',
  6: '六日[むいか]',
  7: '七日[なのか]',
  8: '八日[ようか]',
  9: '九日[ここのか]',
  10: '十日[とおか]',
  14: '十四日[じゅうよっか]',
  20: '二十日[はつか]',
};

/** German side of a Japanese snippet: no readings. */
export const plain = stripRuby;
