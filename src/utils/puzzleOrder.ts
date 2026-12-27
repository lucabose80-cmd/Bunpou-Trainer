import { stripRuby } from './rubyParser';

/** Tiles that only consist of a particle belong to the word before them. */
const PARTICLE_TILE = /^(は|が|を|に|へ|で|も|まで|から|より|だけ|しか)$/;

/** Words that may stand anywhere before the predicate without a particle. */
const FREE_ADVERBS = new Set([
  '今日', '昨日', '明日', '今朝', '今晩', '今', 'たった今', '毎日', '毎朝', '毎晩', '毎月', '毎週',
  '先週', '来週', '来月', '来年', '去年', 'もう', 'やっと', 'ゆっくり', '少し', '早く', '全部', 'すぐ',
]);

/** A noun with its case particle. Verb forms such as 飲んで, 食べに or 寒いから must keep their place. */
function isFreePhrase(text: string): boolean {
  if (FREE_ADVERBS.has(text)) return true;
  if (/(前に|後で|見に|のが|のは|のを|こと[がはを]|[ですまるたい]が|ては|ても|んで|いで)$/.test(text)) return false;
  if (/(から|まで|より)$/.test(text)) return /[一-龯ァ-ヶー](から|まで|より)$/.test(text);
  if (/[ぁ-ん]に$/.test(text)) return /(ここ|そこ)に$/.test(text);
  return text.length >= 2 && /[はがをにへでも]$/.test(text);
}

function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((item, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]),
  );
}

/** The topic leads the clause, only a time may come first; 〜から comes before 〜まで. */
function isNaturalOrder(units: string[]): boolean {
  return units.every((unit, i) => {
    const earlier = units.slice(0, i);
    if (unit.endsWith('は')) {
      return earlier.every((u) => u.endsWith('は') || /[日時月年]に$|^(今|昨|明|毎|先|来|去)[日朝晩月週年]?$|^たった今$/.test(u));
    }
    return !(unit.endsWith('から') && earlier.some((u) => u.endsWith('まで')));
  });
}

/**
 * Japanese only fixes the predicate at the end of a clause: 「昨日映画を見ました」 and
 * 「映画を昨日見ました」 are both correct. Returns every such order, the model answer first.
 */
export function acceptedPuzzleSentences(tokens: string[]): string[] {
  const units: string[] = [];
  let prefix = '';
  tokens.map(stripRuby).forEach((tile, i, all) => {
    if (PARTICLE_TILE.test(tile) && units.length > 0 && !prefix) {
      units[units.length - 1] += tile;
      return;
    }
    // この, 新しい, 友達の … stay in front of the noun they describe.
    const next = `${all[i + 1] ?? ''}${PARTICLE_TILE.test(all[i + 2] ?? '') ? all[i + 2] : ''}`;
    if (/[いのな]$/.test(tile) && !PARTICLE_TILE.test(all[i + 1] ?? '') && isFreePhrase(next)) {
      prefix += tile;
      return;
    }
    units.push(prefix + tile);
    prefix = '';
  });

  let sentences = [''];
  let run: string[] = [];
  const flush = () => {
    const orders = [run, ...permutations(run).filter(isNaturalOrder)];
    sentences = sentences.flatMap((s) => orders.map((o) => s + o.join('')));
    run = [];
  };
  for (const unit of units) {
    if (isFreePhrase(unit)) {
      run.push(unit);
    } else {
      flush();
      sentences = sentences.map((s) => s + unit);
    }
  }
  flush();
  return Array.from(new Set(sentences));
}
