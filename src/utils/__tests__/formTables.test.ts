import { describe, expect, it } from 'vitest';
import { CONJUGATION_VERBS } from '../../data/conjugationBank';
import { stripRuby } from '../rubyParser';
import {
  ADJ_COLUMNS,
  ADJ_ROW_GROUPS,
  ENDING_COLUMNS,
  ENDING_ROWS,
  VERB_ROW_GROUPS,
} from '../formTables';

const verb = (dict: string) => CONJUGATION_VERBS.find((v) => v.dict === dict)!;
const verbForms = (dict: string) =>
  VERB_ROW_GROUPS.flatMap((g) => g.rows).map((row) => {
    const value = row.build(verb(dict));
    return value === null ? null : stripRuby(value);
  });

describe('Nachschlage-Tabellen', () => {
  it('zeigt alle Formen eines Verbs', () => {
    expect(verbForms('飲む')).toEqual([
      '飲みます', '飲みません', '飲みました', '飲みませんでした', '飲みましょう', '飲みたい',
      '飲む', '飲まない', '飲んだ', '飲まなかった', '飲んで', '飲まなくて',
      '飲める', '飲もう', '飲めば', '飲まなければ', '飲んだら', '飲まれる', '飲ませる', '飲まされる',
    ]);
  });

  it('lässt Formen weg, die es nicht gibt', () => {
    const aru = verbForms('ある');
    expect(aru).toContain('ない');
    expect(aru).not.toContain('ありたい');
    expect(aru.filter((f) => f === null).length).toBeGreaterThanOrEqual(6);
  });

  it('hat für jede Zeile eine eindeutige Kennung und für jede Endung ein Verb', () => {
    const ids = VERB_ROW_GROUPS.flatMap((g) => g.rows).map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ENDING_ROWS.every((r) => r.word)).toBe(true);
    expect(ENDING_COLUMNS.map((c) => stripRuby(c.build(verb('行く'))!)).slice(0, 3)).toEqual(['行きます', '行って', '行った']);
  });

  it('beugt Adjektive und Nomen', () => {
    const rows = ADJ_ROW_GROUPS.flatMap((g) => g.rows);
    const byId = (id: string) =>
      ADJ_COLUMNS.map(({ word }) => {
        const value = rows.find((r) => r.id === id)!.build(word);
        return value === null ? null : stripRuby(value);
      });
    expect(byId('past')).toEqual(['高かった', 'よかった', '静かだった', '学生だった']);
    expect(byId('negativePolite')).toEqual(['高くないです', 'よくないです', '静かじゃありません', '学生じゃありません']);
    expect(byId('modifier')).toEqual(['高い', 'いい', '静かな', '学生の']);
    expect(byId('adverb')).toEqual(['高く', 'よく', '静かに', null]);
  });
});
