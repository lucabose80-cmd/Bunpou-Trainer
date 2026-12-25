import { getGrammarById } from '../data';
import { Exercise, ExerciseType, GrammarPoint, GrammarProgress, VocabHelpMode, VocabProgress } from '../types/grammar';
import { evaluateJapaneseAnswer } from '../utils/japaneseEvaluator';
import { stripRuby } from '../utils/rubyParser';
import { partitionVocabHints } from '../utils/vocabKnowledge';
import { ArrowLeft, BookOpen, CheckCircle2, HelpCircle, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { JapaneseInput } from './JapaneseInput';
import { RubyText } from './RubyText';

const TYPE_LABELS: Record<ExerciseType, string> = {
  cloze: 'Lückentext',
  translate: 'Aktiv schreiben',
  puzzle: 'Satz-Puzzle',
  fix: 'Fehler-Detektiv',
  dialogue: 'Mini-Dialog',
};

interface SessionViewProps {
  exercises: Exercise[];
  progressMap: Record<string, GrammarProgress>;
  showFurigana: boolean;
  romajiEnabled: boolean;
  vocabHelpMode: VocabHelpMode;
  vocabKnowledge: Record<string, VocabProgress>;
  onVocabLookup: (key: string) => void;
  onVocabUnassisted: (keys: string[]) => void;
  onResult: (grammarId: string, exerciseId: string, isCorrect: boolean) => void;
  onOpenGrammar: (gp: GrammarPoint) => void;
  onExit: () => void;
  onRestart: () => void;
}

interface FeedbackState {
  verdict: 'correct' | 'close' | 'wrong';
  feedbackDe: string;
  answerDisplay: string;
  explanationDe: string;
  canOverride: boolean;
}

function deterministicShuffle(items: string[], seedStr: string): string[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function SessionView({
  exercises,
  progressMap,
  showFurigana,
  romajiEnabled,
  vocabHelpMode,
  vocabKnowledge,
  onVocabLookup,
  onVocabUnassisted,
  onResult,
  onOpenGrammar,
  onExit,
  onRestart,
}: SessionViewProps) {
  const [queue, setQueue] = useState<Exercise[]>(exercises);
  const [retriedIds, setRetriedIds] = useState<Set<string>>(() => new Set());
  const [introducedGrammarIds, setIntroducedGrammarIds] = useState<Set<string>>(() => new Set());
  const [index, setIndex] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [selectedTokens, setSelectedTokens] = useState<number[]>([]);
  const [pickedSegment, setPickedSegment] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showHiddenVocab, setShowHiddenVocab] = useState(false);
  const [lookedUpThisCard, setLookedUpThisCard] = useState<Set<string>>(() => new Set());
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionAnswered, setSessionAnswered] = useState(0);

  const current = queue[index];
  const grammar = current ? getGrammarById(current.grammarId) : undefined;
  const isFinished = index >= queue.length;

  useEffect(() => {
    setTextInput('');
    setSelectedTokens([]);
    setPickedSegment(null);
    setShowHint(false);
    setShowHiddenVocab(false);
    setLookedUpThisCard(new Set());
    setFeedback(null);
  }, [index]);

  const puzzleBank = useMemo(() => {
    if (!current || current.type !== 'puzzle') return [];
    const all = current.distractor ? [...current.tokens, current.distractor] : [...current.tokens];
    return deterministicShuffle(all, current.id);
  }, [current]);

  if (!current && !isFinished) {
    return (
      <div className="card stack" style={{ textAlign: 'center' }}>
        <h2>Keine Aufgaben gefunden</h2>
        <button type="button" className="btn-primary" onClick={onExit}>Zurück</button>
      </div>
    );
  }

  if (isFinished) {
    const accuracy = sessionAnswered > 0 ? Math.round((sessionCorrect / sessionAnswered) * 100) : 0;
    return (
      <div className="card summary-hero">
        <div className="summary-stamp">完</div>
        <h1>Session geschafft!</h1>
        <p className="muted">
          Du hast {sessionCorrect} von {sessionAnswered} Aufgaben direkt gelöst ({accuracy}%).
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
          <button type="button" className="btn-secondary" onClick={onRestart}>
            <RotateCcw size={16} /> Noch eine Runde
          </button>
          <button type="button" className="btn-primary" onClick={onExit}>
            Zur Startseite
          </button>
        </div>
      </div>
    );
  }

  const commitOutcome = (isCorrect: boolean, nextFeedback: FeedbackState) => {
    setFeedback(nextFeedback);
    setSessionAnswered((c) => c + 1);
    if (isCorrect) {
      setSessionCorrect((c) => c + 1);
    } else if (!retriedIds.has(current.id)) {
      setRetriedIds((prev) => new Set(prev).add(current.id));
      setQueue((prev) => [...prev, current]);
    }
    const hints =
      current.type === 'translate' || current.type === 'dialogue' ? current.vocabHints ?? [] : [];
    const unassisted = hints
      .map((h) => h.jp)
      .filter((jp) => !lookedUpThisCard.has(jp));
    if (unassisted.length > 0) {
      onVocabUnassisted(unassisted);
    }
    onResult(current.grammarId, current.id, isCorrect);
  };

  const renderVocabHints = (hints: { jp: string; de: string }[]) => {
    if (hints.length === 0) return null;
    const { visible, hiddenKnown } = partitionVocabHints(hints, vocabKnowledge, vocabHelpMode);
    return (
      <div className="hint-chips">
        {visible.map((vh) => (
          <span key={vh.jp} className="vocab-chip">
            <strong>{vh.jp}</strong> {vh.de}
          </span>
        ))}
        {hiddenKnown.length > 0 && !showHiddenVocab && (
          <button
            type="button"
            className="vocab-chip"
            style={{ cursor: 'pointer', border: '1px dashed var(--border)', background: 'transparent' }}
            onClick={() => {
              setShowHiddenVocab(true);
              const nextSet = new Set(lookedUpThisCard);
              for (const h of hiddenKnown) {
                nextSet.add(h.jp);
                onVocabLookup(h.jp);
              }
              setLookedUpThisCard(nextSet);
            }}
          >
            + {hiddenKnown.length} Vokabel-Hilfe{hiddenKnown.length > 1 ? 'n' : ''} zeigen
          </button>
        )}
        {showHiddenVocab &&
          hiddenKnown.map((vh) => (
            <span key={vh.jp} className="vocab-chip">
              <strong>{vh.jp}</strong> {vh.de}
            </span>
          ))}
      </div>
    );
  };

  const handleCheckText = () => {
    if (feedback) return;

    if (current.type === 'cloze' || current.type === 'translate' || current.type === 'dialogue') {
      const result = evaluateJapaneseAnswer(textInput, current.acceptedAnswers, current.acceptedKana);
      const ok = result.verdict === 'correct';
      commitOutcome(ok, {
        verdict: result.verdict,
        feedbackDe: result.feedbackDe,
        answerDisplay: current.displayAnswer,
        explanationDe: current.explanationDe,
        canOverride: !ok && current.type !== 'cloze',
      });
      return;
    }

    if (current.type === 'fix') {
      if (pickedSegment === null) return;
      const pickedCorrectSpot = pickedSegment === current.errorIndex;
      const allowEmpty = current.acceptedFixes.includes('');
      const evalRes =
        allowEmpty && textInput.trim() === ''
          ? { verdict: 'correct' as const, feedbackDe: 'Richtig erkannt – dieses Wort fällt weg!' }
          : evaluateJapaneseAnswer(textInput, current.acceptedFixes, current.acceptedFixesKana);

      const ok = pickedCorrectSpot && evalRes.verdict === 'correct';
      commitOutcome(ok, {
        verdict: ok ? 'correct' : pickedCorrectSpot ? evalRes.verdict : 'wrong',
        feedbackDe: pickedCorrectSpot
          ? evalRes.feedbackDe
          : 'Das war nicht die fehlerhafte Stelle. Schau dir die Korrektur unten an.',
        answerDisplay: current.correctedFullSentence,
        explanationDe: current.explanationDe,
        canOverride: false,
      });
    }
  };

  const handleCheckPuzzle = () => {
    if (feedback || current.type !== 'puzzle') return;
    const built = selectedTokens.map((i) => stripRuby(puzzleBank[i])).join('');
    const target = current.tokens.map((t) => stripRuby(t)).join('');
    const ok = built === target;
    commitOutcome(ok, {
      verdict: ok ? 'correct' : 'wrong',
      feedbackDe: ok ? 'Perfekt zusammengesetzt!' : 'Die Reihenfolge stimmt noch nicht ganz.',
      answerDisplay: current.tokens.join(''),
      explanationDe: current.explanationDe,
      canOverride: false,
    });
  };

  const handleOverrideCorrect = () => {
    if (!feedback) return;
    setSessionCorrect((c) => c + 1);
    onResult(current.grammarId, current.id, true);
    setFeedback({
      ...feedback,
      verdict: 'correct',
      feedbackDe: 'Als richtig gewertet! Gut mitgedacht.',
      canOverride: false,
    });
  };

  const progressPct = Math.round(((index + (feedback ? 1 : 0)) / Math.max(1, queue.length)) * 100);
  const gpProgress = grammar ? progressMap[grammar.id] : undefined;
  const needsLessonIntro =
    !!grammar &&
    !feedback &&
    !introducedGrammarIds.has(grammar.id) &&
    (gpProgress?.correctCount ?? 0) === 0 &&
    (gpProgress?.wrongCount ?? 0) === 0;

  if (needsLessonIntro && grammar) {
    return (
      <div className="stack">
        <div className="session-top">
          <button type="button" className="icon-btn" onClick={onExit} aria-label="Session beenden">
            <ArrowLeft size={18} />
          </button>
          <div className="progress-track" style={{ flex: 1 }}>
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="muted" style={{ fontWeight: 700, fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
            {index + 1} / {queue.length}
          </span>
        </div>

        <article className="card stack">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className={`badge ${grammar.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{grammar.level}</span>
            <span className="badge badge-type">Neu lernen · Erklärung</span>
          </div>
          <div>
            <h1 style={{ marginBottom: 4 }}>{grammar.pattern}</h1>
            <p className="muted" style={{ fontSize: '0.95rem', fontWeight: 600 }}>{grammar.titleDe}</p>
          </div>
          <p style={{ lineHeight: 1.55 }}>{grammar.summaryDe}</p>
          <div style={{ background: 'var(--surface-2)', padding: '10px 12px', borderRadius: 10 }}>
            <div className="eyebrow" style={{ marginBottom: 4 }}>Bildung / Struktur</div>
            <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{grammar.formation}</div>
          </div>
          {grammar.tipDe && (
            <div style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>
              <strong>Merkhilfe:</strong> {grammar.tipDe}
            </div>
          )}
          <div className="stack" style={{ gap: 8 }}>
            <div className="eyebrow">Beispiele</div>
            {grammar.examples.map((ex, exIdx) => (
              <div key={exIdx} style={{ background: 'var(--surface-2)', padding: '8px 12px', borderRadius: 10 }}>
                <div style={{ fontSize: '1.08rem', fontWeight: 600 }}>
                  <RubyText text={ex.jp} showFurigana={showFurigana} />
                </div>
                <div className="muted" style={{ fontSize: '0.85rem' }}>{ex.de}</div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setIntroducedGrammarIds((prev) => new Set(prev).add(grammar.id))}
          >
            Verstanden – jetzt üben!
          </button>
        </article>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="session-top">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Session beenden">
          <ArrowLeft size={18} />
        </button>
        <div className="progress-track" style={{ flex: 1 }}>
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
        <span className="muted" style={{ fontWeight: 700, fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
          {index + 1} / {queue.length}
        </span>
      </div>

      <article className="card exercise-card">
        <div className="exercise-meta">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {grammar && (
              <span className={`badge ${grammar.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{grammar.level}</span>
            )}
            <span className="badge badge-type">{TYPE_LABELS[current.type]}</span>
            {current.isGenerated && (
              <span className="badge badge-generated">
                <Sparkles size={11} /> Dynamisch
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button type="button" className="btn-ghost" onClick={() => setShowHint((h) => !h)}>
              <HelpCircle size={15} /> Tipp
            </button>
            {grammar && (
              <button type="button" className="btn-ghost" onClick={() => onOpenGrammar(grammar)}>
                <BookOpen size={15} /> Erklärung
              </button>
            )}
          </div>
        </div>

        {/* Exercise Body */}
        {current.type === 'cloze' && (
          <>
            <h2>{current.promptDe}</h2>
            <div className="sentence-box">
              <div className="jp-large">
                <RubyText text={current.sentenceBefore} showFurigana={showFurigana} />
                <span className="blank-slot">{textInput || '＿＿＿'}</span>
                <RubyText text={current.sentenceAfter} showFurigana={showFurigana} />
              </div>
              <div className="cue-line">{current.cue}</div>
            </div>
            <JapaneseInput
              id={`input-${current.id}`}
              label="Lücke ausfüllen"
              value={textInput}
              onChange={setTextInput}
              onSubmit={handleCheckText}
              romajiEnabled={romajiEnabled}
              disabled={!!feedback}
            />
          </>
        )}

        {current.type === 'translate' && (
          <>
            <h2>{current.promptDe}</h2>
            {renderVocabHints(current.vocabHints)}
            <JapaneseInput
              id={`input-${current.id}`}
              label="Japanischen Satz schreiben"
              value={textInput}
              onChange={setTextInput}
              onSubmit={handleCheckText}
              romajiEnabled={romajiEnabled}
              disabled={!!feedback}
            />
          </>
        )}

        {current.type === 'dialogue' && (
          <>
            <p className="muted">{current.contextDe}</p>
            <div className="dialogue-bubble">
              <div className="dialogue-speaker">{current.speakerA.name}</div>
              <div className="jp-large">
                <RubyText text={current.speakerA.jp} showFurigana={showFurigana} />
              </div>
              <div className="muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>{current.speakerA.de}</div>
            </div>
            <h2>{current.replyGoalDe}</h2>
            {renderVocabHints(current.vocabHints ?? [])}
            <JapaneseInput
              id={`input-${current.id}`}
              label="Antwort schreiben"
              value={textInput}
              onChange={setTextInput}
              onSubmit={handleCheckText}
              romajiEnabled={romajiEnabled}
              disabled={!!feedback}
            />
          </>
        )}

        {current.type === 'puzzle' && (
          <>
            <h2>{current.promptDe}</h2>
            <div className="puzzle-zone" aria-label="Zusammengesetzter Satz">
              {selectedTokens.length === 0 ? (
                <span className="muted" style={{ fontSize: '0.86rem' }}>Tippe die Bausteine in der richtigen Reihenfolge an …</span>
              ) : (
                selectedTokens.map((bankIdx) => (
                  <button
                    key={bankIdx}
                    type="button"
                    className="token-chip selected"
                    disabled={!!feedback}
                    onClick={() => setSelectedTokens((prev) => prev.filter((x) => x !== bankIdx))}
                  >
                    <RubyText text={puzzleBank[bankIdx]} showFurigana={showFurigana} interactive={false} />
                  </button>
                ))
              )}
            </div>
            <div className="puzzle-bank">
              {puzzleBank.map((tok, bankIdx) => {
                const used = selectedTokens.includes(bankIdx);
                return (
                  <button
                    key={bankIdx}
                    type="button"
                    className="token-chip"
                    disabled={used || !!feedback}
                    onClick={() => setSelectedTokens((prev) => [...prev, bankIdx])}
                  >
                    <RubyText text={tok} showFurigana={showFurigana} interactive={false} />
                  </button>
                );
              })}
            </div>
            {!feedback && (
              <button
                type="button"
                className="btn-primary"
                disabled={selectedTokens.length === 0}
                onClick={handleCheckPuzzle}
              >
                Prüfen
              </button>
            )}
          </>
        )}

        {current.type === 'fix' && (
          <>
            <h2>{current.promptDe}</h2>
            <p className="muted">1. Tippe den falschen Teil an · 2. Schreibe die Korrektur</p>
            <div className="fix-segments">
              {current.segments.map((seg, i) => (
                <button
                  key={i}
                  type="button"
                  className={`segment-btn ${pickedSegment === i ? 'picked' : ''}`}
                  disabled={!!feedback}
                  onClick={() => setPickedSegment(i)}
                >
                  <RubyText text={seg} showFurigana={showFurigana} interactive={false} />
                </button>
              ))}
            </div>
            {pickedSegment !== null && !feedback && (
              <JapaneseInput
                id={`input-${current.id}`}
                label="Korrektur eingeben"
                value={textInput}
                onChange={setTextInput}
                onSubmit={handleCheckText}
                romajiEnabled={romajiEnabled}
                placeholder={
                  current.acceptedFixes.includes('')
                    ? 'Leer lassen zum Weglassen oder Korrektur …'
                    : 'Korrigierte Form eingeben …'
                }
                submitLabel="Korrektur prüfen"
              />
            )}
            {pickedSegment !== null && !feedback && current.acceptedFixes.includes('') && (
              <button type="button" className="btn-secondary" onClick={handleCheckText}>
                Dieses Wort weglassen
              </button>
            )}
          </>
        )}

        {showHint && !feedback && (
          <div className="formation-box" style={{ fontFamily: 'var(--font-sans)' }}>
            <strong>Tipp:</strong> {current.hint}
          </div>
        )}

        {feedback && (
          <div className={`feedback-box feedback-${feedback.verdict}`} role="status">
            <div className="feedback-title">
              {feedback.verdict === 'correct' ? (
                <CheckCircle2 size={20} color="var(--matcha)" />
              ) : (
                <XCircle size={20} color={feedback.verdict === 'close' ? 'var(--amber)' : 'var(--accent)'} />
              )}
              <span>{feedback.feedbackDe}</span>
            </div>
            <div className="feedback-answer">
              <RubyText text={feedback.answerDisplay} showFurigana={showFurigana} />
            </div>
            <p className="muted" style={{ color: 'var(--ink)', fontSize: '0.88rem' }}>{feedback.explanationDe}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
              <button type="button" className="btn-primary" onClick={() => setIndex((i) => i + 1)}>
                Weiter
              </button>
              {feedback.canOverride && (
                <button type="button" className="btn-secondary" onClick={handleOverrideCorrect}>
                  Trotzdem richtig
                </button>
              )}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
