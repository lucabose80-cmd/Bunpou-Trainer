import { finalizeRomaji, katakanaToHiragana } from './romajiToKana';

export type EvaluationVerdict = 'correct' | 'close' | 'wrong';

export interface EvaluationResult {
  verdict: EvaluationVerdict;
  normalizedInput: string;
  matchedAnswer?: string;
  feedbackDe: string;
}

function normalizeText(raw: string): string {
  const converted = finalizeRomaji(raw.trim().normalize('NFKC'));
  return converted
    .replace(/[\s　。、！？?!,.・ー〜～「」『』()（）]/g, '')
    .toLowerCase();
}

function stripOptionalPronoun(text: string): string {
  return text.replace(/^(わたしは|私は|ぼくは|僕は|わたしも|私も)/, '');
}

function stripPoliteTail(text: string): string {
  return text.replace(/(です|ます|でした|ました|か)$/, '');
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function matchesWithOptionalTopic(candidateInput: string, targetNorm: string): boolean {
  if (targetNorm.length < 4) return false;
  if (!candidateInput.endsWith(targetNorm)) return false;
  const prefix = candidateInput.slice(0, candidateInput.length - targetNorm.length);
  return (
    prefix.length >= 2 &&
    prefix.length <= 7 &&
    prefix.endsWith('は') &&
    !prefix.slice(0, -1).includes('は')
  );
}

function stripLeadingTopicPrefix(candidateInput: string, targetNorm: string): string {
  if (targetNorm.length < 4) return candidateInput;
  const waIdx = candidateInput.indexOf('は');
  if (waIdx >= 1 && waIdx <= 6 && waIdx < candidateInput.length - 2) {
    return candidateInput.slice(waIdx + 1);
  }
  return candidateInput;
}

export function evaluateJapaneseAnswer(
  userInput: string,
  acceptedAnswers: string[],
  acceptedKana: string[],
): EvaluationResult {
  const normInput = normalizeText(userInput);
  const normInputKana = katakanaToHiragana(normInput);

  if (!normInput) {
    return {
      verdict: 'wrong',
      normalizedInput: '',
      feedbackDe: 'Bitte gib erst eine Antwort auf Japanisch oder Romaji ein.',
    };
  }

  const allTargets = [
    ...acceptedAnswers.map((a) => ({ raw: a, norm: normalizeText(a), isKana: false })),
    ...acceptedKana.map((k) => ({ raw: k, norm: katakanaToHiragana(normalizeText(k)), isKana: true })),
  ];

  // Exact match (with or without leading わたしは/私は or natural <Topic>は)
  const inputNoPronoun = stripOptionalPronoun(normInput);
  const inputKanaNoPronoun = stripOptionalPronoun(normInputKana);

  for (const target of allTargets) {
    const candidateInput = target.isKana ? normInputKana : normInput;
    const candidateNoPronoun = target.isKana ? inputKanaNoPronoun : inputNoPronoun;
    const targetNoPronoun = stripOptionalPronoun(target.norm);

    if (
      candidateInput === target.norm ||
      (candidateNoPronoun.length >= 2 && candidateNoPronoun === targetNoPronoun) ||
      matchesWithOptionalTopic(candidateInput, target.norm)
    ) {
      return {
        verdict: 'correct',
        normalizedInput: finalizeRomaji(userInput.trim()),
        matchedAnswer: target.raw,
        feedbackDe: 'Genau richtig! Sehr gut geschrieben.',
      };
    }
  }

  // Close match: missing polite ending or small typo (distance <= 2)
  for (const target of allTargets) {
    const candidateInput = target.isKana ? inputKanaNoPronoun : inputNoPronoun;
    const targetNoPronoun = stripOptionalPronoun(target.norm);

    if (
      targetNoPronoun.length >= 4 &&
      stripPoliteTail(candidateInput) === stripPoliteTail(targetNoPronoun) &&
      candidateInput !== targetNoPronoun
    ) {
      return {
        verdict: 'close',
        normalizedInput: finalizeRomaji(userInput.trim()),
        matchedAnswer: target.raw,
        feedbackDe: 'Fast perfekt! Achte auf die Höflichkeitsform (z. B. です / ます / か) am Satzende.',
      };
    }

    const maxDist = targetNoPronoun.length >= 7 ? 2 : 1;
    const dist = levenshtein(candidateInput, targetNoPronoun);
    const topicStripped = stripLeadingTopicPrefix(candidateInput, targetNoPronoun);
    const distTopic =
      topicStripped !== candidateInput ? levenshtein(topicStripped, targetNoPronoun) : dist;
    if (targetNoPronoun.length >= 3 && Math.min(dist, distTopic) <= maxDist) {
      return {
        verdict: 'close',
        normalizedInput: finalizeRomaji(userInput.trim()),
        matchedAnswer: target.raw,
        feedbackDe: 'Sehr nah dran! Da steckt nur ein kleiner Tipp- oder Partikelfehler drin.',
      };
    }
  }

  return {
    verdict: 'wrong',
    normalizedInput: finalizeRomaji(userInput.trim()),
    feedbackDe: 'Noch nicht ganz – schau dir die Musterlösung und die Erklärung unten an.',
  };
}
