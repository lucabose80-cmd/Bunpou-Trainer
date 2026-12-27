import { useContext, useMemo, useRef, useState } from 'react';
import { BookOpenCheck, CheckCircle2, ChevronRight, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import { READING_BANK, ReadingPassage } from '../data/readingBank';
import {
  GrammarProgress,
  JlptLevel,
  ReadingPassageProgress,
  UnknownKanjiMode,
  VocabProgress,
} from '../types/grammar';
import {
  assessJapaneseTextFit,
  getRecommendedJlptLevel,
  TextFitTier,
} from '../utils/comprehensibleInput';
import { triggerHaptic } from '../utils/haptics';
import { generateJapaneseReading } from '../utils/practiceGenerators';
import { extractVocabKeysFromJapaneseText, normalizeVocabKey } from '../utils/vocabKnowledge';
import { JapaneseText, KnownKanjiContext } from './JapaneseText';
import { SpeakButton } from './SpeakButton';

interface ReadingTrainerViewProps {
  defaultLevel: 'all' | JlptLevel;
  knownKanji: Set<string>;
  furiganaEnabled: boolean;
  unknownKanjiMode: UnknownKanjiMode;
  readingProgress: Record<string, ReadingPassageProgress>;
  vocabKnowledge: Record<string, VocabProgress>;
  grammarProgress: Record<string, GrammarProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (correct: boolean) => void;
  onCompletePassage: (passageId: string, score: number, total: number) => void;
  onVocabUnassisted: (keys: string[]) => void;
}

const FIT_ORDER: Record<TextFitTier, number> = { fit: 0, stretch: 1, hard: 2 };

function fitBadgeStyle(tier: TextFitTier): React.CSSProperties {
  if (tier === 'fit') {
    return { background: 'rgba(22, 163, 74, 0.14)', color: '#15803d' };
  }
  if (tier === 'stretch') {
    return { background: 'rgba(217, 119, 6, 0.14)', color: '#b45309' };
  }
  return { background: 'rgba(220, 38, 38, 0.12)', color: '#b91c1c' };
}

type Step = 'read' | 'quiz' | 'result';

function stripFurigana(raw: string): string {
  return raw.replace(/\[([^\]]+)\]/g, '');
}

export function ReadingTrainerView({
  defaultLevel,
  knownKanji: _knownKanji,
  furiganaEnabled,
  unknownKanjiMode: _unknownKanjiMode,
  readingProgress,
  vocabKnowledge,
  grammarProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompletePassage,
  onVocabUnassisted,
}: ReadingTrainerViewProps) {
  const parentCtx = useContext(KnownKanjiContext);
  const [level, setLevel] = useState<'all' | JlptLevel>(defaultLevel);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generatedPassage, setGeneratedPassage] = useState<ReadingPassage | null>(null);
  const [genSeed, setGenSeed] = useState(1);
  const [step, setStep] = useState<Step>('read');
  const [showGlossary, setShowGlossary] = useState(false);
  const [showTextInQuiz, setShowTextInQuiz] = useState(false);
  const [showAllFurigana, setShowAllFurigana] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const lookedUpRef = useRef<Set<string>>(new Set());
  const usedGlossaryRef = useRef<boolean>(false);

  const recommendedLevel = useMemo(
    () => getRecommendedJlptLevel(grammarProgress),
    [grammarProgress],
  );

  const pool = useMemo(() => {
    const base = level === 'all' ? READING_BANK : READING_BANK.filter((p) => p.level === level);
    return base
      .map((p, idx) => ({
        p,
        idx,
        rank: FIT_ORDER[assessJapaneseTextFit(p.textJp, p.level, vocabKnowledge, grammarProgress).tier],
      }))
      .sort((a, b) => a.rank - b.rank || a.idx - b.idx)
      .map((entry) => entry.p);
  }, [level, vocabKnowledge, grammarProgress]);

  const currentIdx = Math.max(0, pool.findIndex((p) => p.id === selectedId));
  const passage = generatedPassage ?? pool[currentIdx] ?? pool[0];
  const fit = useMemo(
    () => assessJapaneseTextFit(passage.textJp, passage.level, vocabKnowledge, grammarProgress),
    [passage.textJp, passage.level, vocabKnowledge, grammarProgress],
  );
  const plainText = useMemo(() => stripFurigana(passage.textJp), [passage.textJp]);
  const saved = readingProgress[passage.id];

  const trackedCtx = useMemo(
    () => ({
      ...parentCtx,
      onVocabLookup: (key: string) => {
        lookedUpRef.current.add(normalizeVocabKey(key));
        parentCtx.onVocabLookup?.(key);
      },
    }),
    [parentCtx],
  );

  const resetForPassage = (id: string) => {
    setGeneratedPassage(null);
    setSelectedId(id);
    setStep('read');
    setAnswers({});
    setShowGlossary(false);
    setShowTextInQuiz(false);
    lookedUpRef.current.clear();
    usedGlossaryRef.current = false;
  };

  const generateFresh = () => {
    const target: JlptLevel = level === 'all' ? recommendedLevel : level;
    setGeneratedPassage(generateJapaneseReading(target, Date.now() + genSeed));
    setGenSeed((s) => s + 1);
    setStep('read');
    setAnswers({});
    setShowGlossary(false);
    setShowTextInQuiz(false);
    lookedUpRef.current.clear();
    usedGlossaryRef.current = false;
  };

  const handleNext = () => {
    if (generatedPassage) {
      generateFresh();
      return;
    }
    const next = pool[(currentIdx + 1) % pool.length];
    if (next) resetForPassage(next.id);
  };

  const handlePickAnswer = (questionId: string, choice: string, correctAnswer: string) => {
    if (answers[questionId]) return;
    const isCorrect = choice === correctAnswer;
    const nextAnswers = { ...answers, [questionId]: choice };
    setAnswers(nextAnswers);
    triggerHaptic(isCorrect ? 'success' : 'error', hapticsEnabled);
    onRecordAnswer(isCorrect);

    if (Object.keys(nextAnswers).length === passage.questions.length) {
      const score = passage.questions.filter((q) => nextAnswers[q.id] === q.answer).length;
      if (score / Math.max(1, passage.questions.length) >= 0.66) {
        const glossaryKeys = new Set(passage.glossary.map((g) => normalizeVocabKey(g.jp)));
        const candidates = [
          ...extractVocabKeysFromJapaneseText(passage.textJp),
          ...Array.from(glossaryKeys),
        ];
        const unassisted = Array.from(new Set(candidates)).filter((k) => {
          if (!k) return false;
          if (lookedUpRef.current.has(k)) return false;
          if (usedGlossaryRef.current && glossaryKeys.has(k)) return false;
          return true;
        });
        if (unassisted.length > 0) {
          onVocabUnassisted(unassisted);
        }
      }
      onCompletePassage(passage.id, score, passage.questions.length);
      setStep('result');
    }
  };

  const score = passage.questions.filter((q) => answers[q.id] === q.answer).length;
  const total = passage.questions.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const verdict =
    pct === 100
      ? 'Super verstanden!'
      : pct >= 66
        ? 'Gut verstanden!'
        : 'Lies den Text am besten nochmal kurz.';

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="muted" style={{ fontSize: '0.82rem' }}>
            Gelernte Kanji erscheinen ohne Furigana.
          </span>
          <button type="button" className="btn-secondary" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={generateFresh}>
            <Sparkles size={13} /> Neu generieren
          </button>
        </div>
        <div className="segmented" role="group" aria-label="Level filtern">
          {(['all', 'N5', 'N4'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={level === lvl ? 'active' : ''}
              onClick={() => {
                setLevel(lvl);
                setGeneratedPassage(null);
                setSelectedId(null);
                setStep('read');
                setAnswers({});
                setShowGlossary(false);
                setShowTextInQuiz(false);
                lookedUpRef.current.clear();
                usedGlossaryRef.current = false;
              }}
            >
              {lvl === 'all' ? 'Alle' : lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Kompakte Text-Auswahl */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {pool.map((p, i) => {
          const rp = readingProgress[p.id];
          const active = p.id === passage.id;
          return (
            <button
              key={p.id}
              type="button"
              className="btn-secondary"
              style={{
                padding: '6px 11px',
                fontSize: '0.78rem',
                whiteSpace: 'nowrap',
                borderColor: active ? 'var(--accent)' : undefined,
                background: active ? 'var(--accent-soft, rgba(220,38,38,0.08))' : undefined,
                color: active ? 'var(--accent)' : undefined,
              }}
              onClick={() => resetForPassage(p.id)}
            >
              <span>Text {i + 1}</span>
              {rp && (
                <span style={{ opacity: 0.85, marginLeft: 4 }}>
                  {rp.passed ? `✓ ${rp.bestScore}/${rp.total}` : `${rp.bestScore}/${rp.total}`}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <KnownKanjiContext.Provider value={trackedCtx}>
      <article className="card stack" style={{ gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4, flexWrap: 'wrap' }}>
              <span className={`badge ${passage.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{passage.level}</span>
              <span className="badge" style={fitBadgeStyle(fit.tier)}>{fit.labelDe}</span>
              <span className="muted" style={{ fontSize: '0.78rem' }}>{passage.genreDe}</span>
              {saved?.passed && (
                <span className="badge badge-mastered">
                  <CheckCircle2 size={12} /> Bestanden ({saved.bestScore}/{saved.total})
                </span>
              )}
            </div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              <JapaneseText
                text={passage.title}
                showFurigana={furiganaEnabled || showAllFurigana}
              />
            </h2>
            <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.84rem' }}>{passage.summaryDe}</p>
          </div>
          <span className="muted" style={{ fontSize: '0.78rem' }}>
            {step === 'read' ? 'Schritt 1/3 · Lesen' : step === 'quiz' ? 'Schritt 2/3 · Abfrage' : 'Schritt 3/3 · Ergebnis'}
          </span>
        </div>

        {step === 'read' && (
          <>
            <div
              style={{
                padding: '16px',
                borderRadius: 12,
                background: 'var(--surface-2, rgba(128,128,128,0.08))',
                fontSize: '1.18rem',
                lineHeight: 2.1,
              }}
            >
              <JapaneseText
                text={passage.textJp}
                showFurigana={furiganaEnabled || showAllFurigana}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <SpeakButton text={plainText} speed="normal" label="Vorlesen" />
              <SpeakButton text={plainText} speed="slow" label="Langsam" />
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setShowAllFurigana((v) => !v)}
              >
                {showAllFurigana ? <EyeOff size={15} /> : <Eye size={15} />}
                <span>{showAllFurigana ? 'Kanji-Sync aktiv' : 'Alle Lesungen zeigen'}</span>
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setShowGlossary((v) => {
                    if (!v) usedGlossaryRef.current = true;
                    return !v;
                  });
                }}
              >
                <BookOpenCheck size={15} />
                <span>{showGlossary ? 'Wörter ausblenden' : 'Wörter zeigen'}</span>
              </button>
            </div>

            {showGlossary && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {passage.glossary.map((g) => (
                  <span
                    key={g.jp}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 8,
                      background: 'var(--surface-2, rgba(128,128,128,0.1))',
                      fontSize: '0.82rem',
                    }}
                  >
                    <strong>{g.jp}</strong> ({g.reading}) = {g.de}
                  </span>
                ))}
              </div>
            )}

            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setAnswers({});
                setShowTextInQuiz(false);
                setStep('quiz');
              }}
            >
              Verständnis prüfen ({total} Fragen)
            </button>
          </>
        )}

        {(step === 'quiz' || step === 'result') && (
          <>
            <button
              type="button"
              className="btn-ghost"
              style={{ width: 'fit-content', paddingLeft: 0 }}
              onClick={() => setShowTextInQuiz((v) => !v)}
            >
              {showTextInQuiz ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{showTextInQuiz ? 'Text wieder ausblenden' : 'Text nochmal ansehen'}</span>
            </button>

            {showTextInQuiz && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'var(--surface-2, rgba(128,128,128,0.08))',
                  fontSize: '1.05rem',
                  lineHeight: 2.0,
                }}
              >
                  <JapaneseText
                    text={passage.textJp}
                    showFurigana={furiganaEnabled || showAllFurigana}
                  />
              </div>
            )}

            <div className="stack" style={{ gap: 12 }}>
              {passage.questions.map((q, qi) => {
                const picked = answers[q.id];
                const isCorrect = picked === q.answer;
                return (
                  <div
                    key={q.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: '1px solid var(--border, rgba(128,128,128,0.2))',
                      display: 'grid',
                      gap: 8,
                    }}
                  >
                    <strong style={{ fontSize: '0.92rem' }}>
                      {qi + 1}. {q.questionDe}
                    </strong>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {q.choices.map((c) => {
                        const isPicked = picked === c;
                        const isRightChoice = c === q.answer;
                        return (
                          <button
                            key={c}
                            type="button"
                            className="btn-secondary"
                            style={{
                              padding: '7px 12px',
                              fontSize: '0.84rem',
                              borderColor: picked
                                ? isRightChoice
                                  ? 'var(--matcha, #16a34a)'
                                  : isPicked
                                    ? 'var(--accent, #dc2626)'
                                    : undefined
                                : undefined,
                              background: picked
                                ? isRightChoice
                                  ? 'var(--matcha-soft, rgba(22,163,74,0.14))'
                                  : isPicked
                                    ? 'rgba(220,38,38,0.12)'
                                    : undefined
                                : undefined,
                            }}
                            onClick={() => handlePickAnswer(q.id, c, q.answer)}
                          >
                            {c}
                          </button>
                        );
                      })}
                    </div>
                    {picked && (
                      <div className="muted" style={{ fontSize: '0.82rem' }}>
                        {isCorrect ? '✓ Richtig! ' : `✗ Richtig wäre: ${q.answer}. `}
                        <JapaneseText
                          text={q.explanationDe}
                          className="jp-prose"
                          showFurigana={furiganaEnabled || showAllFurigana}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {step === 'result' && (
              <div
                style={{
                  padding: '16px',
                  borderRadius: 12,
                  background:
                    pct >= 66
                      ? 'var(--matcha-soft, rgba(22,163,74,0.12))'
                      : 'rgba(220,38,38,0.1)',
                  display: 'grid',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.08rem' }}>
                    {score} von {total} richtig ({pct} %) — {verdict}
                  </div>
                  <div className="muted" style={{ fontSize: '0.82rem', marginTop: 2 }}>
                    {pct >= 66 ? 'Als verstanden gespeichert ✓' : 'Ab 2 von 3 richtigen Antworten gilt der Text als bestanden.'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setAnswers({});
                      setShowTextInQuiz(false);
                      setStep('read');
                      lookedUpRef.current.clear();
                      usedGlossaryRef.current = false;
                    }}
                  >
                    <RotateCcw size={15} /> Nochmal lesen
                  </button>
                  <button type="button" className="btn-primary" onClick={handleNext}>
                    Nächster Text <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </article>
      </KnownKanjiContext.Provider>
    </div>
  );
}
