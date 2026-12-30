import { describe, expect, it } from 'vitest';
import { EXERCISES, GRAMMAR_POINTS } from '../../data';
import { OwnSentenceExercise } from '../../types/grammar';
import { buildAiQuestion } from '../ownSentence/aiQuestion';
import { checkOwnSentence } from '../ownSentence/check';
import { SENTENCE_RULES } from '../ownSentence/rules';
import { rubyToKana, stripRuby } from '../rubyParser';
import { generateOwnSentenceExercise, GENERATOR_BANK, parseGeneratorSentence } from '../sentenceGenerator';
import { FormId } from '../../data/formLessons';
import { formsOfExercise } from '../verbForms';
import { buildSession, getGrammarProgress } from '../sessionEngine';

const check = (grammarId: string, sentence: string) => checkOwnSentence(sentence, grammarId, []);

describe('Eigene Sätze prüfen', () => {
  it('kennt zu jeder Grammatikregel ein Muster', () => {
    expect(Object.keys(GENERATOR_BANK).filter((id) => !SENTENCE_RULES[id])).toEqual([]);
  });

  it('hält keinen Beispielsatz der App für falsch', () => {
    const failed: string[] = [];
    for (const [id, point] of Object.entries(GENERATOR_BANK)) {
      for (const sentence of point.sentences) {
        const { before, answers, after } = parseGeneratorSentence(sentence.jp);
        for (const answer of answers) {
          const full = before + answer + after;
          for (const text of [stripRuby(full), rubyToKana(full)]) {
            const { verdict, messageDe = '' } = check(id, text);
            if (verdict !== 'correct' && !messageDe.includes('sehr kurz')) failed.push(`${id} ${text}: ${verdict} ${messageDe}`);
          }
        }
      }
    }
    expect(failed).toEqual([]);
  });

  it('nennt keine richtige Lösung der Übungen einen Fehler', () => {
    const solutions = EXERCISES.flatMap((ex) => {
      if (ex.type === 'translate' || ex.type === 'dialogue') return [[ex.grammarId, ex.displayAnswer]];
      if (ex.type === 'fix') return [[ex.grammarId, ex.correctedFullSentence]];
      return ex.type === 'puzzle' ? [[ex.grammarId, ex.tokens.join('')]] : [];
    });
    expect(solutions.filter(([id, s]) => check(id, rubyToKana(s)).verdict === 'wrong')).toEqual([]);
  });

  it.each([
    ['n5-te-kara', 'たべってからねます', 'たべてからねます。'],
    ['n5-te-kudasai', 'まどをあけるください', 'まどをあけてください。'],
    ['n5-tai', 'すしをたべるたいです', 'すしをたべたいです。'],
    ['n5-mae-ato', 'たべたまえにてをあらいます', 'たべるまえにてをあらいます。'],
    ['n5-adj-i-na', 'このほんはおもしろいじゃないです', 'このほんはおもしろくないです。'],
    ['n5-noun-modifier', 'しずかへやがすきです', 'しずかなへやがすきです。'],
    ['n5-hoshii', 'あたらしいのくるまがほしいです', 'あたらしいくるまがほしいです。'],
    ['n5-ni-de', 'としょかんにべんきょうします', 'としょかんでべんきょうします。'],
    ['n5-suki-kirai', 'ねこをすきです', 'ねこがすきです。'],
    ['n5-arimasu-imasu', 'へやにねこがあります', 'へやにねこがいます。'],
    ['n5-masu-past', 'きのうがっこうへいきます', 'きのうがっこうへいきました。'],
    ['n5-kara', 'さむいだからまどをしめます', 'さむいからまどをしめます。'],
    ['n5-plain-to-omou', 'あしたはあめですとおもいます', 'あしたはあめだとおもいます。'],
    ['n4-nagara', 'おんがくをきくながらはしります', 'おんがくをききながらはしります。'],
  ])('%s: korrigiert %s', (id, wrong, corrected) => {
    expect(check(id, wrong)).toMatchObject({ verdict: 'wrong', corrected });
  });

  it('nimmt Romaji, Leerzeichen, einfache Form und mehrere Sätze an', () => {
    expect(check('n5-te-kara', 'watashi ha gohan wo tabete kara nemasu').verdict).toBe('correct');
    expect(check('n5-tai', 'にほん へ いきたい').verdict).toBe('correct');
    expect(check('n5-te-iru', 'わたしのいぬはにわでねています。とてもかわいいです。').verdict).toBe('correct');
  });

  it('wertet nicht, was unfertig ist oder was es nicht kennt', () => {
    expect(check('n5-te-kara', 'しゅくだいをする')).toMatchObject({ verdict: 'incomplete', missesRule: true });
    expect(check('n5-te-kara', 'ごはんをたべてから').verdict).toBe('incomplete');
    expect(check('n5-te-iru', 'たぬきがぽんぽこしています').verdict).toBe('unsure');
    const helpers = [{ jp: '猫', reading: 'ねこ', de: 'Katze' }];
    expect(checkOwnSentence('いぬがすきです', 'n5-suki-kirai', helpers).verdict).toBe('incomplete');
    expect(checkOwnSentence('ねこがすきです', 'n5-suki-kirai', helpers).verdict).toBe('correct');
  });
});

describe('Eigene Sätze in den Übungen', () => {
  const at = (mastery: number) =>
    Object.fromEntries(
      GRAMMAR_POINTS.map(({ id }) => [
        id,
        { ...getGrammarProgress({}, id), mastery, correctCount: mastery, nextDueAt: '2020-01-01T00:00:00Z', lastPracticedAt: '2020-01-01T00:00:00Z' },
      ]),
    );
  const count = (config: Parameters<typeof buildSession>[0], mastery: number) =>
    buildSession(config, at(mastery)).filter((ex) => ex.type === 'own').length;

  it('kommen erst, wenn die Regel gut sitzt', () => {
    expect(count({ mode: 'daily', levelFilter: 'all' }, 3)).toBe(0);
    expect(count({ mode: 'daily', levelFilter: 'all' }, 4)).toBe(2);
    expect(count({ mode: 'topic', levelFilter: 'all', topicId: 'n5-tai' }, 5)).toBe(2);
  });

  it('zeigen im Beispiel keine Verbform, die noch nicht dran war', () => {
    const known = new Set<FormId>(['masu']);
    for (let i = 0; i < 20; i += 1) {
      const own = buildSession({ mode: 'topic', levelFilter: 'all', topicId: 'n5-kara' }, at(5), [], [], known)
        .filter((ex) => ex.type === 'own');
      expect(own.length).toBeGreaterThan(0);
      expect(own.flatMap(formsOfExercise).filter((form) => !known.has(form))).toEqual([]);
    }
  });

  it('kommen nicht in Endlos, Stufentest und Aufholrunde', () => {
    expect(count({ mode: 'endless', levelFilter: 'all' }, 5)).toBe(0);
    expect(count({ mode: 'level_check', levelFilter: 'all' }, 5)).toBe(0);
    expect(count({ mode: 'topic', levelFilter: 'all', topicId: 'n5-tai', count: 1 }, 5)).toBe(0);
  });

  it('haben höchstens drei Hilfswörter und ein Beispiel, das die Prüfung besteht', () => {
    for (const id of Object.keys(GENERATOR_BANK)) {
      const ex = generateOwnSentenceExercise(id) as OwnSentenceExercise;
      expect(ex.vocabHints.length).toBeLessThanOrEqual(3);
      const helpers = ex.vocabHints.map(({ jp, de }) => {
        const [word, reading = word] = jp.split(/ \(|\)/);
        return { jp: word, reading, de };
      });
      expect([ex.displayAnswer, checkOwnSentence(stripRuby(ex.displayAnswer), id, helpers).verdict]).toEqual([ex.displayAnswer, 'correct']);
    }
  });
});

describe('Frage für eine KI-App', () => {
  it('enthält Satz und Regel ohne Furigana-Klammern', () => {
    for (const grammar of GRAMMAR_POINTS) {
      const question = buildAiQuestion(grammar, ' ねこがすきです ');
      expect(question).toContain('Mein Satz: ねこがすきです\n');
      expect(question).toContain(`Stufe ${grammar.level}`);
      expect(question).not.toMatch(/\p{Script=Han}\[/u);
    }
  });
});
