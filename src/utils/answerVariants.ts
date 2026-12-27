function unique(items: string[]): string[] {
  return Array.from(new Set(items));
}

/** Adds spellings that are just as correct as the model sentence (ruby notation in, ruby out). */
export function withFreeVariants(sentences: string[]): string[] {
  const rules: ((s: string) => string)[] = [
    (s) => s.replace(/^((?:今日|昨日|明日|今晩|来週|来年|先週|去年|日曜日|週末)\[[^\]]+\])は/, '$1'),
    (s) => s.replace(/^((?:今日|昨日|明日|今晩|来週|来年|先週|去年)\[[^\]]+\])(?![はもがにのでかま])/, '$1は'),
    (s) => s.replace(/へ(?=(?:行|来|帰)\[)/g, 'に'),
    (s) => s.replace(/に(?=(?:行|来|帰)\[)/g, (m, i: number) => (/\]$/.test(s.slice(0, i)) ? 'へ' : m)),
    (s) => s.replace(/じゃ(?=ない|あり)/g, 'では'),
  ];
  return rules.reduce((all, rule) => unique([...all, ...all.map(rule)]), sentences);
}
