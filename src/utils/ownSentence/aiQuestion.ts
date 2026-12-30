import { GrammarPoint } from '../../types/grammar';
import { stripRuby } from '../rubyParser';

/** Fertige Frage zum Einfügen in eine KI-App: Sie prüft auch, was die App nicht kann, nämlich Sinn und Natürlichkeit. */
export function buildAiQuestion(grammar: GrammarPoint, sentence: string): string {
  return [
    `Ich lerne Japanisch (Stufe ${grammar.level.toUpperCase()}) und habe zum Üben einen eigenen Satz geschrieben.`,
    '',
    `Regel: ${stripRuby(grammar.pattern)} (${stripRuby(grammar.titleDe)})`,
    `Bildung: ${stripRuby(grammar.formation)}`,
    `Mein Satz: ${sentence.trim()}`,
    '',
    'Bitte prüfe ihn auf Deutsch:',
    '1. Ist die Grammatik richtig, und passt die Regel hier?',
    '2. Ergibt der Satz Sinn, und klingt er natürlich?',
    '3. Was bedeutet er auf Deutsch?',
    '',
    'Wenn etwas nicht stimmt, zeig mir den verbesserten Satz und erkläre kurz, warum. Bleib bei Wörtern und Formen meiner Stufe und schreib Japanisch in Hiragana.',
  ].join('\n');
}
