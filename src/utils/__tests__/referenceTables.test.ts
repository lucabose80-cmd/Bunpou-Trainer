import { describe, expect, it } from 'vitest';
import { COUNTER_GROUPS, DAY_READINGS, NUMBER_COLUMNS, PARTICLE_GROUPS } from '../../data/referenceTables';

const counters = COUNTER_GROUPS.flatMap((g) => g.counters);

describe('Zählwort- und Partikeltabellen', () => {
  it('haben für jedes Zählwort die Zahlen 1 bis 10, nur in Kana', () => {
    for (const c of counters) {
      expect(c.readings, c.id).toHaveLength(10);
      for (const reading of [...c.readings, c.question]) expect(reading, c.id).toMatch(/^!?[ぁ-ん]+$/);
    }
    expect(new Set(counters.map((c) => c.id)).size).toBe(counters.length);
  });

  it('zählen bis zum 31. und führen die Lautwechsel', () => {
    expect(DAY_READINGS).toHaveLength(31);
    expect(DAY_READINGS[19]).toBe('!はつか');
    expect(NUMBER_COLUMNS[2].readings[5]).toBe('!ろっぴゃく');
    expect(counters.find((c) => c.id === 'hon')!.readings[2]).toBe('!さんぼん');
  });

  it('zeigen jedes Partikelbeispiel nur einmal', () => {
    const examples = PARTICLE_GROUPS.flatMap((g) => g.uses.map((u) => u.example));
    expect(new Set(examples).size).toBe(examples.length);
  });
});
