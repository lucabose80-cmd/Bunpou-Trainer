import { getGrammarById } from '../data';
import { FORM_LESSON_BY_ID, FormId } from '../data/formLessons';
import {
  Exercise,
  ExerciseType,
  GrammarPoint,
  GrammarProgress,
  JlptLevel,
  TtsSpeed,
  VocabHelpMode,
  VocabProgress,
} from '../types/grammar';
import { checkOwnSentence, SentenceCheck } from '../utils/ownSentence/check';
import { buildAiQuestion } from '../utils/ownSentence/aiQuestion';
import { evaluateExerciseAnswer, getPoliteness } from '../utils/politeness';
import { DailyExtra } from '../utils/dailyExtras';
import { getGrammarProgress } from '../utils/sessionEngine';
import { formIntroId, formsOfExercise, getLearnedForms } from '../utils/verbForms';
import { hintToRuby, stripRuby } from '../utils/rubyParser';
import { acceptedPuzzleSentences } from '../utils/puzzleOrder';
import { speakJapanese, stopSpeaking, unlockWebTts } from '../utils/tts';
import { getProvenVocab, partitionVocabHints } from '../utils/vocabKnowledge';
import { ArrowLeft, BookOpen, CheckCircle2, HelpCircle, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AiCheckButton } from './AiCheckButton';
import { CatchUpSummary } from './CatchUpSummary';
import { DailyExtraCard } from './DailyExtraCard';
import { FormLessonCard } from './FormLessonCard';
import { JapaneseInput } from './JapaneseInput';
import { OwnSentenceNotice, OwnSentenceResult } from './OwnSentence';
import { RubyText } from './RubyText';
import { SpeakButton } from './SpeakButton';
import { StageNote } from './StageNote';

const TYPE_LABELS: Record<ExerciseType, string> = {
  cloze: 'Lückentext',
  translate: 'Aktiv schreiben',
  puzzle: 'Satz-Puzzle',
  fix: 'Fehler-Detektiv',
  dialogue: 'Mini-Dialog',
  own: 'Eigener Satz',
};

function getFeedbackSpeakText(ex: Exercise): string {
  switch (ex.type) {
    case 'cloze':
      return `${ex.sentenceBefore}${ex.displayAnswer}${ex.sentenceAfter}`;
    case 'translate':
    case 'dialogue':
    case 'own':
      return ex.displayAnswer;
    case 'puzzle':
      return ex.tokens.join('');
    case 'fix':
      return ex.correctedFullSentence;
  }
}

function getSolution(ex: Exercise): string {
  if (ex.type === 'puzzle') return ex.tokens.join('');
  return ex.type === 'fix' ? ex.correctedFullSentence : ex.displayAnswer;
}

function getExerciseAppearSpeakText(ex: Exercise): string | null {
  return ex.type === 'dialogue' ? ex.speakerA.jp : null;
}

interface SessionViewProps {
  exercises: Exercise[];
  /** Practice tasks after the grammar cards, only in the daily session. */
  extras: DailyExtra[];
  onPracticeAnswer: (correct: boolean) => void;
  onFormAnswer: (form: FormId, correct: boolean) => void;
  onCompletePractice: (key: string, score: number, total: number) => void;
  onReadTime: (key: string, sec: number) => void;
  progressMap: Record<string, GrammarProgress>;
  seenIntroIds: string[];
  onMarkIntroSeen: (grammarId: string) => void;
  romajiEnabled: boolean;
  vocabHelpMode: VocabHelpMode;
  vocabKnowledge: Record<string, VocabProgress>;
  ttsSpeed: TtsSpeed;
  autoSpeak: boolean;
  onVocabLookup: (key: string) => void;
  onVocabQuiz: (key: string, isCorrect: boolean, written: boolean) => void;
  onVocabUnassisted: (keys: string[]) => void;
  onResult: (grammarId: string, exerciseId: string, isCorrect: boolean) => void;
  /** `before` is null for repeats, they do not change the progress. */
  onOverrideCorrect: (grammarId: string, before: GrammarProgress | null) => void;
  onOpenGrammar: (gp: GrammarPoint) => void;
  onExit: () => void;
  onRestart: () => void;
  levelCheckLevel?: JlptLevel;
  /** Catch-up round after a long break: how much is left to check afterwards. */
  catchUpPending?: number;
  onPassLevelCheck?: (level: JlptLevel) => void;
}

interface FeedbackState {
  verdict: 'correct' | 'close' | 'wrong';
  feedbackDe: string;
  answerDisplay: string;
  explanationDe: string;
  canOverride: boolean;
  /** Grammar progress before this answer, needed to undo a wrong verdict. */
  progressBefore?: GrammarProgress;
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
  extras,
  onPracticeAnswer,
  onFormAnswer,
  onCompletePractice,
  onReadTime,
  progressMap,
  seenIntroIds,
  onMarkIntroSeen,
  romajiEnabled,
  vocabHelpMode,
  vocabKnowledge,
  ttsSpeed,
  autoSpeak,
  onVocabLookup,
  onVocabQuiz,
  onVocabUnassisted,
  onResult,
  onOverrideCorrect,
  onOpenGrammar,
  onExit,
  onRestart,
  levelCheckLevel,
  catchUpPending,
  onPassLevelCheck,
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
  const [ownCheck, setOwnCheck] = useState<SentenceCheck | null>(null);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionAnswered, setSessionAnswered] = useState(0);
  const [forgotten, setForgotten] = useState<string[]>([]);
  const isCatchUp = catchUpPending !== undefined;
  const lastAutoSpokenKeyRef = useRef<string | null>(null);
  const checkSavedRef = useRef(false);

  const current = queue[index];
  const grammar = current ? getGrammarById(current.grammarId) : undefined;
  const total = queue.length + extras.length;
  const extra = index >= queue.length ? extras[index - queue.length] : undefined;
  const isFinished = index >= total;
  const gpProgress = grammar ? progressMap[grammar.id] : undefined;
  // Tests only check what is known; everywhere else a conjugation is explained before it is asked.
  const findFormLesson = (ex: Exercise | undefined) => {
    if (!ex || levelCheckLevel || isCatchUp) return undefined;
    const learned = getLearnedForms(seenIntroIds, progressMap);
    const missing = formsOfExercise(ex).find((form) => !learned.has(form));
    return missing && FORM_LESSON_BY_ID.get(missing);
  };
  const formLesson = feedback ? undefined : findFormLesson(current);
  const needsLessonIntro =
    !levelCheckLevel &&
    !!grammar &&
    !formLesson &&
    !feedback &&
    !introducedGrammarIds.has(grammar.id) &&
    !seenIntroIds.includes(grammar.id) &&
    (gpProgress?.mastery ?? 0) < 2;

  useEffect(() => {
    if (!isFinished || !levelCheckLevel || checkSavedRef.current) return;
    const acc = sessionAnswered > 0 ? Math.round((sessionCorrect / sessionAnswered) * 100) : 0;
    if (acc >= 80) {
      checkSavedRef.current = true;
      onPassLevelCheck?.(levelCheckLevel);
    }
  }, [isFinished, levelCheckLevel, sessionAnswered, sessionCorrect, onPassLevelCheck]);

  useEffect(() => {
    unlockWebTts();
    return () => {
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    setTextInput('');
    setSelectedTokens([]);
    setPickedSegment(null);
    setShowHint(false);
    setShowHiddenVocab(false);
    setLookedUpThisCard(new Set());
    setFeedback(null);
    setOwnCheck(null);
  }, [index]);

  useEffect(() => {
    if (isFinished || !autoSpeak || formLesson) return;
    if (needsLessonIntro && grammar) {
      const key = `intro:${grammar.id}:${index}`;
      if (lastAutoSpokenKeyRef.current === key) return;
      const sample = grammar.examples[0]?.jp;
      if (sample) {
        lastAutoSpokenKeyRef.current = key;
        speakJapanese(sample, ttsSpeed);
      }
      return;
    }
    if (!needsLessonIntro && current) {
      const key = `ex:${current.id}:${index}`;
      if (lastAutoSpokenKeyRef.current === key) return;
      const appearText = getExerciseAppearSpeakText(current);
      if (appearText) {
        lastAutoSpokenKeyRef.current = key;
        speakJapanese(appearText, ttsSpeed);
      }
    }
  }, [autoSpeak, current, grammar, index, isFinished, needsLessonIntro, formLesson, ttsSpeed]);

  const puzzleBank = useMemo(() => {
    if (!current || current.type !== 'puzzle') return [];
    const all = current.distractor ? [...current.tokens, current.distractor] : [...current.tokens];
    return deterministicShuffle(all, current.id);
  }, [current]);

  const politeness = useMemo(() => (current ? getPoliteness(current) : null), [current]);

  const handleExit = () => {
    stopSpeaking();
    onExit();
  };

  const handleRestart = () => {
    stopSpeaking();
    onRestart();
  };

  if (extra) {
    return (
      <div className="stack">
        <div className="session-top">
          <button type="button" className="icon-btn" onClick={handleExit} aria-label="Session beenden">
            <ArrowLeft size={18} />
          </button>
          <div className="progress-track" style={{ flex: 1 }}>
            <div className="progress-fill" style={{ width: `${Math.round((index / total) * 100)}%` }} />
          </div>
          <span className="muted" style={{ fontWeight: 700, fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
            {index + 1} / {total}
          </span>
        </div>
        <DailyExtraCard
          key={extra.id}
          extra={extra}
          nextLabel={index + 1 >= total ? 'Ergebnis ansehen' : 'Weiter'}
          onAnswer={(ok) => {
            setSessionAnswered((c) => c + 1);
            if (ok) setSessionCorrect((c) => c + 1);
            onPracticeAnswer(ok);
          }}
          onFormAnswer={onFormAnswer}
          progressMap={progressMap}
          onVocabLookup={onVocabLookup}
          onVocabQuiz={(key, ok, written) => {
            if (!ok) setForgotten((prev) => [...prev, extra.questions.find((q) => q.vocabKey === key)?.wordRuby ?? key]);
            onVocabQuiz(key, ok, written);
          }}
          onReadTime={onReadTime}
          romajiEnabled={romajiEnabled}
          onVocabUnassisted={onVocabUnassisted}
          onComplete={onCompletePractice}
          onNext={() => {
            setIndex((i) => i + 1);
            window.scrollTo(0, 0);
          }}
        />
      </div>
    );
  }

  if (!current && !isFinished) {
    return (
      <div className="card stack" style={{ textAlign: 'center' }}>
        <h2>Keine Aufgaben gefunden</h2>
        <button type="button" className="btn-primary" onClick={handleExit}>Zurück</button>
      </div>
    );
  }

  if (isFinished && isCatchUp) {
    return (
      <CatchUpSummary
        answered={sessionAnswered}
        correct={sessionCorrect}
        forgotten={forgotten}
        renderLabel={(label) => <RubyText text={label} />}
        pendingCount={catchUpPending}
        onContinue={handleRestart}
        onExit={handleExit}
      />
    );
  }

  if (isFinished) {
    const accuracy = sessionAnswered > 0 ? Math.round((sessionCorrect / sessionAnswered) * 100) : 0;
    const passedCheck = Boolean(levelCheckLevel && accuracy >= 80);
    return (
      <div className="card summary-hero">
        <div className="summary-stamp">{levelCheckLevel ? (passedCheck ? '合' : '再') : '完'}</div>
        <h1>
          {levelCheckLevel
            ? passedCheck
              ? `${levelCheckLevel}-Test bestanden!`
              : `${levelCheckLevel}-Test noch nicht bestanden`
            : 'Session geschafft!'}
        </h1>
        <p className="muted">
          Du hast {sessionCorrect} von {sessionAnswered} Aufgaben direkt gelöst ({accuracy}%).
          {levelCheckLevel && !passedCheck ? ' Ab 80 % gilt der Test als bestanden.' : ''}
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
          <button type="button" className="btn-secondary" onClick={handleRestart}>
            <RotateCcw size={16} /> Noch eine Runde
          </button>
          <button type="button" className="btn-primary" onClick={handleExit}>
            Zur Startseite
          </button>
        </div>
      </div>
    );
  }

  const commitOutcome = (isCorrect: boolean, nextFeedback: FeedbackState) => {
    setFeedback({
      ...nextFeedback,
      progressBefore: getGrammarProgress(progressMap, current.grammarId),
    });
    // Repeats of a missed exercise are practice only: score and level test use the first attempt.
    const isFirstAttempt = !retriedIds.has(current.id);
    if (isFirstAttempt) {
      setSessionAnswered((c) => c + 1);
      if (isCorrect) setSessionCorrect((c) => c + 1);
    }
    if (!isCorrect && isCatchUp) {
      // No repeat here: a second try right after the solution says nothing about what is still known.
      setForgotten((prev) => [...prev, grammar?.titleDe ?? current.grammarId]);
    } else if (!isCorrect && isFirstAttempt) {
      setRetriedIds((prev) => new Set(prev).add(current.id));
      setQueue((prev) => [...prev, current]);
    }
    const hints =
      current.type === 'translate' || current.type === 'dialogue' ? current.vocabHints ?? [] : [];
    const unassisted = getProvenVocab(hints, vocabKnowledge, vocabHelpMode, isCorrect, lookedUpThisCard);
    if (unassisted.length > 0) {
      onVocabUnassisted(unassisted);
    }
    if (isFirstAttempt) onResult(current.grammarId, current.id, isCorrect);
    else onPracticeAnswer(isCorrect);
    if (autoSpeak) {
      speakJapanese(getFeedbackSpeakText(current), ttsSpeed);
    }
  };

  const renderVocabHints = (hints: { jp: string; de: string }[]) => {
    if (hints.length === 0) return null;
    const { visible, hiddenKnown } = partitionVocabHints(hints, vocabKnowledge, vocabHelpMode);
    return (
      <div className="hint-chips">
        {visible.map((vh) => (
          <span key={vh.jp} className="vocab-chip">
            <strong><RubyText text={hintToRuby(vh.jp)} /></strong> {vh.de}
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
              <strong><RubyText text={hintToRuby(vh.jp)} /></strong> {vh.de}
            </span>
          ))}
      </div>
    );
  };

  /** Erst nach der eigenen Prüfung der App, als zweite Meinung. */
  const aiQuestion =
    current?.type === 'own' && ownCheck && grammar && textInput.trim() ? buildAiQuestion(grammar, textInput) : null;

  const finishOwnSentence = (isCorrect: boolean, feedbackDe: string, canOverride = false) =>
    commitOutcome(isCorrect, {
      verdict: isCorrect ? 'correct' : 'wrong',
      feedbackDe,
      answerDisplay: getSolution(current),
      explanationDe: current.explanationDe,
      canOverride,
    });

  const handleCheckText = () => {
    if (feedback) return;

    if (current.type === 'own') {
      const helpers = current.vocabHints.map(({ jp, de }) => {
        const [word, reading = word] = jp.split(/ \(|\)/);
        return { jp: word, reading, de };
      });
      const check = checkOwnSentence(textInput, current.grammarId, helpers);
      setOwnCheck(check);
      if (check.verdict === 'correct') {
        finishOwnSentence(true, 'Gut gebaut! Ich habe keinen Fehler gefunden.');
      } else if (check.verdict === 'wrong') {
        finishOwnSentence(false, check.issues.length > 1 ? 'Hier stimmt etwas noch nicht.' : 'Fast! Eine Stelle stimmt noch nicht.', true);
      }
      return;
    }

    if (current.type === 'cloze' || current.type === 'translate' || current.type === 'dialogue') {
      const result = evaluateExerciseAnswer(current, textInput);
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
          : evaluateExerciseAnswer(current, textInput);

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
    const ok = acceptedPuzzleSentences(current.tokens).includes(built);
    commitOutcome(ok, {
      verdict: ok ? 'correct' : 'wrong',
      feedbackDe: ok ? 'Perfekt zusammengesetzt!' : 'Die Reihenfolge stimmt noch nicht ganz.',
      answerDisplay: current.tokens.join(''),
      explanationDe: current.explanationDe,
      canOverride: false,
    });
  };

  const handleOverrideCorrect = () => {
    if (!feedback?.progressBefore) return;
    const isRepeat = queue.indexOf(current) < index;
    if (!isRepeat) {
      setSessionCorrect((c) => c + 1);
      // Drop the repeat that was queued when the answer first counted as wrong.
      setQueue((prev) => prev.filter((ex, i) => i <= index || ex !== current));
      if (isCatchUp) setForgotten((prev) => prev.slice(0, -1));
    }
    onOverrideCorrect(current.grammarId, isRepeat ? null : feedback.progressBefore);
    setFeedback({
      ...feedback,
      verdict: 'correct',
      feedbackDe: 'Als richtig gewertet! Gut mitgedacht.',
      canOverride: false,
    });
  };

  const progressPct = Math.round(((index + (feedback ? 1 : 0)) / Math.max(1, total)) * 100);
  const feedbackSpeakText = getFeedbackSpeakText(current);
  const plainAnswerDisplay = !politeness
    ? ''
    : current.type === 'fix'
      ? `${current.segments.slice(0, -1).join('')}${politeness.plainDisplay}`
      : politeness.plainDisplay;

  const handleNext = () => {
    stopSpeaking();
    window.scrollTo(0, 0);
    const nextIndex = index + 1;
    const upcoming = queue[nextIndex];
    setIndex(nextIndex);
    if (!upcoming || !autoSpeak || findFormLesson(upcoming)) return;

    const upcomingGrammar = getGrammarById(upcoming.grammarId);
    const upcomingProg = upcomingGrammar ? progressMap[upcomingGrammar.id] : undefined;
    const upcomingNeedsIntro =
      !!upcomingGrammar &&
      !introducedGrammarIds.has(upcomingGrammar.id) &&
      !seenIntroIds.includes(upcomingGrammar.id) &&
      (upcomingProg?.mastery ?? 0) < 2;

    if (upcomingNeedsIntro && upcomingGrammar) {
      const sample = upcomingGrammar.examples[0]?.jp;
      if (sample) {
        lastAutoSpokenKeyRef.current = `intro:${upcomingGrammar.id}:${nextIndex}`;
        speakJapanese(sample, ttsSpeed);
      }
      return;
    }

    const appearText = getExerciseAppearSpeakText(upcoming);
    if (appearText) {
      lastAutoSpokenKeyRef.current = `ex:${upcoming.id}:${nextIndex}`;
      speakJapanese(appearText, ttsSpeed);
    }
  };

  if (formLesson) {
    return (
      <div className="stack">
        <div className="session-top">
          <button type="button" className="icon-btn" onClick={handleExit} aria-label="Session beenden">
            <ArrowLeft size={18} />
          </button>
          <div className="progress-track" style={{ flex: 1 }}>
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="muted" style={{ fontWeight: 700, fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
            {index + 1} / {total}
          </span>
        </div>
        <FormLessonCard
          key={formLesson.id}
          lesson={formLesson}
          ttsSpeed={ttsSpeed}
          doneLabel="Weiter zur Aufgabe"
          onDone={() => {
            onMarkIntroSeen(formIntroId(formLesson.id));
            window.scrollTo(0, 0);
          }}
        />
      </div>
    );
  }

  if (needsLessonIntro && grammar) {
    return (
      <div className="stack">
        <div className="session-top">
          <button type="button" className="icon-btn" onClick={handleExit} aria-label="Session beenden">
            <ArrowLeft size={18} />
          </button>
          <div className="progress-track" style={{ flex: 1 }}>
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="muted" style={{ fontWeight: 700, fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
            {index + 1} / {total}
          </span>
        </div>

        <article className="card stack">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className={`badge ${grammar.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{grammar.level}</span>
            <span className="badge badge-type">Neu lernen · Erklärung</span>
          </div>
          <div>
            <h1 style={{ marginBottom: 4 }}><RubyText text={grammar.pattern} className="jp-pattern" /></h1>
            <p className="muted" style={{ fontSize: '0.95rem', fontWeight: 600 }}>{grammar.titleDe}</p>
          </div>
          <p style={{ lineHeight: 1.55 }}><RubyText text={grammar.summaryDe} className="jp-prose" /></p>
          <div style={{ background: 'var(--surface-2)', padding: '10px 12px', borderRadius: 10 }}>
            <div className="eyebrow" style={{ marginBottom: 4 }}>Bildung / Struktur</div>
            <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
              <RubyText text={grammar.formation} />
            </div>
          </div>
          {grammar.tipDe && (
            <div style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>
              <strong>Merkhilfe:</strong> <RubyText text={grammar.tipDe} className="jp-prose" />
            </div>
          )}
          <div className="stack" style={{ gap: 8 }}>
            <div className="eyebrow">Beispiele</div>
            {grammar.examples.map((ex, exIdx) => (
              <div
                key={exIdx}
                style={{
                  background: 'var(--surface-2)',
                  padding: '8px 12px',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '1.08rem', fontWeight: 600 }}>
                    <RubyText text={ex.jp} />
                  </div>
                  <div className="muted" style={{ fontSize: '0.85rem' }}>{ex.de}</div>
                </div>
                <SpeakButton text={ex.jp} speed={ttsSpeed} compact />
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              stopSpeaking();
              onMarkIntroSeen(grammar.id);
              setIntroducedGrammarIds((prev) => new Set(prev).add(grammar.id));
              if (autoSpeak) {
                const appearText = getExerciseAppearSpeakText(current);
                if (appearText) {
                  lastAutoSpokenKeyRef.current = `ex:${current.id}:${index}`;
                  speakJapanese(appearText, ttsSpeed);
                }
              }
            }}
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
        <button type="button" className="icon-btn" onClick={handleExit} aria-label="Session beenden">
          <ArrowLeft size={18} />
        </button>
        <div className="progress-track" style={{ flex: 1 }}>
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="muted" style={{ fontWeight: 700, fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
            {index + 1} / {total}
          </span>
          {grammar && <StageNote stage={gpProgress?.mastery ?? 0} subject={grammar.titleDe} />}
        </div>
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

        {politeness && !feedback && (
          <p className="form-note">
            {politeness.asked === 'polite'
              ? 'Gefragt ist die höfliche Form (です/ます).'
              : 'Höfliche oder einfache Form: Beides zählt.'}
          </p>
        )}

        {/* Exercise Body */}
        {current.type === 'cloze' && (
          <>
            <h2><RubyText text={current.promptDe} className="jp-prose" /></h2>
            <div className="sentence-box">
              <div className="jp-large">
                <RubyText text={current.sentenceBefore} />
                <span className="blank-slot">{textInput || '＿＿＿'}</span>
                <RubyText text={current.sentenceAfter} />
              </div>
              <div className="cue-line"><RubyText text={current.cue} /></div>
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
            <h2><RubyText text={current.promptDe} className="jp-prose" /></h2>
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

        {current.type === 'own' && (
          <>
            <h2><RubyText text={current.promptDe} className="jp-prose" /></h2>
            <p className="muted">
              {current.vocabHints.length > 1
                ? 'Benutze mindestens eins dieser Wörter. Der Rest ist deine Idee.'
                : 'Worum es geht, ist deine Idee.'}
            </p>
            <div className="hint-chips">
              {current.vocabHints.map((vh) => (
                <span key={vh.jp} className="vocab-chip">
                  <strong><RubyText text={hintToRuby(vh.jp)} /></strong> {vh.de}
                </span>
              ))}
            </div>
            <JapaneseInput
              id={`input-${current.id}`}
              label="Eigenen Satz schreiben"
              value={textInput}
              onChange={(next) => {
                setTextInput(next);
                setOwnCheck(null);
              }}
              onSubmit={handleCheckText}
              romajiEnabled={romajiEnabled}
              placeholder="Dein eigener Satz …"
              disabled={!!feedback}
            />
            {ownCheck && !feedback && (
              <OwnSentenceNotice
                exercise={current}
                grammar={grammar}
                check={ownCheck}
                onDecide={(ok) => finishOwnSentence(ok, ok ? 'Als richtig gewertet.' : 'Kein Problem, das kommt wieder dran.')}
              />
            )}
            {!feedback && aiQuestion && <AiCheckButton key={aiQuestion} question={aiQuestion} />}
            {!feedback && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setOwnCheck(null);
                  finishOwnSentence(false, 'Hier ist ein Beispiel. Die Aufgabe kommt noch einmal.');
                }}
              >
                Mir fällt nichts ein, Beispiel zeigen
              </button>
            )}
          </>
        )}

        {current.type === 'dialogue' && (
          <>
            <p className="muted">{current.contextDe}</p>
            <div className="dialogue-bubble">
              <div className="dialogue-speaker">{current.speakerA.name}</div>
              <div className="jp-large">
                <RubyText text={current.speakerA.jp} />
              </div>
              <div className="muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>{current.speakerA.de}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
                <SpeakButton text={current.speakerA.jp} speed="normal" label="Anhören" />
                <SpeakButton text={current.speakerA.jp} speed="slow" label="Langsam" />
              </div>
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
            <h2><RubyText text={current.promptDe} className="jp-prose" /></h2>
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
                    <RubyText text={puzzleBank[bankIdx]} interactive={false} />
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
                    onClick={() => {
                      if (autoSpeak) speakJapanese(tok, ttsSpeed);
                      setSelectedTokens((prev) => [...prev, bankIdx]);
                    }}
                  >
                    <RubyText text={tok} interactive={false} />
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
            <h2><RubyText text={current.promptDe} className="jp-prose" /></h2>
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
                  <RubyText text={seg} interactive={false} />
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
            <strong>Tipp:</strong> <RubyText text={current.hint} className="jp-prose" />
          </div>
        )}

        {isCatchUp && !feedback && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() =>
              commitOutcome(false, {
                verdict: 'wrong',
                feedbackDe: 'Kein Problem, das kommt wieder dran.',
                answerDisplay: getSolution(current),
                explanationDe: current.explanationDe,
                canOverride: false,
              })
            }
          >
            Weiß ich nicht mehr
          </button>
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
              {current.type === 'own' ? (
                <OwnSentenceResult exercise={current} input={textInput} check={ownCheck} />
              ) : politeness?.asked === 'both' ? (
                <>
                  <div className="feedback-form-label">Höflich</div>
                  <RubyText text={feedback.answerDisplay} />
                  <div className="feedback-form-label">Einfach</div>
                  <RubyText text={plainAnswerDisplay} />
                </>
              ) : (
                <RubyText text={feedback.answerDisplay} />
              )}
            </div>
            {current.type === 'own' && ownCheck?.verdict === 'correct' && (
              <p className="muted" style={{ fontSize: '0.82rem' }}>
                Geprüft sind Regel, Formen und Partikeln, nicht ob der Satz inhaltlich passt.
              </p>
            )}
            {aiQuestion && <AiCheckButton key={aiQuestion} question={aiQuestion} />}
            <p className="muted" style={{ color: 'var(--ink)', fontSize: '0.88rem' }}><RubyText text={feedback.explanationDe} className="jp-prose" /></p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 4 }}>
              <SpeakButton text={feedbackSpeakText} speed="normal" label="Anhören" />
              <SpeakButton text={feedbackSpeakText} speed="slow" label="Langsam" />
              <button type="button" className="btn-primary" onClick={handleNext}>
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
