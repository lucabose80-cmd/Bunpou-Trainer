import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Check, ChevronRight } from 'lucide-react';
import { FORM_LESSON_BY_ID, FORM_LESSONS, FormId, FormLesson } from '../data/formLessons';
import { GrammarProgress, JlptLevel, TtsSpeed } from '../types/grammar';
import { getRecommendedJlptLevel } from '../utils/comprehensibleInput';
import {
  acceptedForms,
  buildFormQuestion,
  DrillQuestion,
  getFormProgress,
  getReviewForms,
  isFormDue,
  isWrittenFormCorrect,
} from '../utils/formDrill';
import { triggerHaptic } from '../utils/haptics';
import { formIntroId, getLearnedForms } from '../utils/verbForms';
import { FormLessonCard } from './FormLessonCard';
import { RubyText } from './RubyText';
import { SpeakButton } from './SpeakButton';
import { StageNote } from './StageNote';
import { WrittenVocabAnswer } from './WrittenVocabAnswer';

interface ConjugationDrillViewProps {
  defaultLevel: 'all' | JlptLevel;
  grammarProgress: Record<string, GrammarProgress>;
  seenIntroIds: string[];
  onMarkIntroSeen: (introId: string) => void;
  romajiEnabled: boolean;
  ttsSpeed: TtsSpeed;
  hapticsEnabled: boolean;
  onRecordAnswer: (correct: boolean) => void;
  onFormAnswer: (form: FormId, correct: boolean) => void;
  onVocabUnassisted: (keys: string[]) => void;
  onVocabLookup: (key: string) => void;
}

/** A missed question comes again after so many others. */
const RETRY_AFTER = 3;
/** The last words are not asked again right away. */
const RECENT_WORDS = 6;

interface Task {
  id: number;
  question: DrillQuestion;
  /** Repeats are practice only, like in the session: they do not change the level. */
  isRepeat: boolean;
}

export function ConjugationDrillView({
  defaultLevel,
  grammarProgress,
  seenIntroIds,
  onMarkIntroSeen,
  romajiEnabled,
  ttsSpeed,
  hapticsEnabled,
  onRecordAnswer,
  onFormAnswer,
  onVocabUnassisted,
  onVocabLookup,
}: ConjugationDrillViewProps) {
  const [level, setLevel] = useState<'all' | JlptLevel>(defaultLevel);
  const [task, setTask] = useState<Task | null>(null);
  const [taskCount, setTaskCount] = useState(0);
  const [retries, setRetries] = useState<{ question: DrillQuestion; from: number }[]>([]);
  const [recentWords, setRecentWords] = useState<string[]>([]);
  const [picked, setPicked] = useState<{ text: string; ok: boolean } | null>(null);
  const [streak, setStreak] = useState(0);
  const [openLesson, setOpenLesson] = useState<FormLesson | null>(null);

  const recommendedLevel = useMemo(() => getRecommendedJlptLevel(grammarProgress), [grammarProgress]);
  const learnedForms = useMemo(() => getLearnedForms(seenIntroIds, grammarProgress), [seenIntroIds, grammarProgress]);
  // Whoever has already learned an N4 form wants to practice it, no matter how much N5 is done.
  const hasN4Form = FORM_LESSONS.some((lesson) => lesson.level === 'N4' && learnedForms.has(lesson.id));
  const effectiveLevel = level === 'all' && recommendedLevel === 'N5' && !hasN4Form ? 'N5' : level;

  const nextTask = (): Task | null => {
    const retry = retries.find((r) => r.from <= taskCount);
    if (retry) return { id: taskCount, question: retry.question, isRepeat: true };
    // Due forms first; an answered one moves to the end, so the others get their turn.
    const form = getReviewForms(learnedForms, grammarProgress, effectiveLevel)[0];
    if (!form) return null;
    const stage = getFormProgress(grammarProgress, form).mastery;
    const question = buildFormQuestion(form, { level: effectiveLevel, stage, avoid: new Set(recentWords) }, Math.random);
    return { id: taskCount, question, isRepeat: false };
  };

  // Built while rendering, so there is no empty card in between; later progress must not swap an open question.
  if (!task) {
    const next = nextTask();
    if (next) {
      setTask(next);
      setTaskCount((n) => n + 1);
      setRetries((prev) => prev.filter((r) => r.question !== next.question));
      setRecentWords((prev) => [...prev, next.question.base.dict].slice(-RECENT_WORDS));
    }
  }

  const advance = () => {
    setTask(null);
    setPicked(null);
  };

  const handleAnswer = (ok: boolean, text: string) => {
    if (picked || !task) return;
    const { question, isRepeat } = task;
    setPicked({ text, ok });
    setStreak((s) => (ok ? s + 1 : 0));
    triggerHaptic(ok ? 'success' : 'error', hapticsEnabled);
    onRecordAnswer(ok);
    if (!isRepeat) onFormAnswer(question.lesson, ok);
    if (ok) {
      onVocabUnassisted([question.base.dict]);
    } else {
      setRetries((prev) => [...prev, { question, from: taskCount + RETRY_AFTER }]);
      onVocabLookup(question.base.dict);
    }
  };

  if (openLesson) {
    return (
      <div className="stack">
        <button type="button" className="btn-ghost" style={{ justifySelf: 'start' }} onClick={() => setOpenLesson(null)}>
          <ArrowLeft size={16} /> Zurück zu den Formen
        </button>
        <FormLessonCard
          key={openLesson.id}
          lesson={openLesson}
          ttsSpeed={ttsSpeed}
          doneLabel="Fertig"
          onDone={() => {
            onMarkIntroSeen(formIntroId(openLesson.id));
            setOpenLesson(null);
            advance();
          }}
        />
      </div>
    );
  }

  const q = task?.question;
  const stage = q ? getFormProgress(grammarProgress, q.lesson).mastery : 0;

  return (
    <div className="stack">
      <section className="card stack" style={{ gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Formen lernen</h2>
        <p className="muted" style={{ margin: 0, fontSize: '0.86rem' }}>
          Abgefragt wird nur, was du hier oder in der Tages-Session schon gelernt hast. Jede Form steigt bis Stufe 5 und
          kommt dann seltener.
        </p>
        <div className="form-lesson-list">
          {FORM_LESSONS.map((lesson) => {
            const isLearned = learnedForms.has(lesson.id);
            return (
              <button key={lesson.id} type="button" className="vocab-chip" onClick={() => setOpenLesson(lesson)}>
                {isLearned && <Check size={14} aria-label="Gelernt" />} {lesson.titleDe}
                {isLearned && (
                  <span className="muted" style={{ fontSize: '0.76rem', marginLeft: 6, whiteSpace: 'nowrap' }}>
                    Stufe {getFormProgress(grammarProgress, lesson.id).mastery}/5
                    {isFormDue(grammarProgress, lesson.id) ? ' · fällig' : ''}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span className="muted" style={{ fontSize: '0.82rem' }}>
          Kurzes Training für Verb- &amp; Adjektiv-Formen · Serie: {streak}
        </span>
        <div className="segmented" role="group" aria-label="Level filtern">
          {(['all', 'N5', 'N4'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={level === lvl ? 'active' : ''}
              onClick={() => {
                setLevel(lvl);
                setRetries([]);
                advance();
              }}
            >
              {lvl === 'all' ? 'Alle' : lvl}
            </button>
          ))}
        </div>
      </div>

      {!q ? (
        <p className="card muted" style={{ margin: 0 }}>
          {learnedForms.size > 0
            ? `Lerne oben zuerst eine Form aus ${effectiveLevel}, dann kannst du sie hier üben.`
            : 'Lerne oben zuerst eine Form, dann kannst du sie hier üben.'}
        </p>
      ) : (
        <article key={task.id} className="card stack" style={{ gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className={`badge ${q.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{q.level}</span>
              {/* Finding the group is part of the task as soon as the form has been right once. */}
              {(stage === 0 || picked) && <span className="badge badge-type">{q.kindLabel}</span>}
              {task.isRepeat && <span className="badge badge-type">Noch einmal</span>}
            </div>
            <StageNote stage={stage} subject={FORM_LESSON_BY_ID.get(q.lesson)!.titleDe} />
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: 12,
              background: 'var(--surface-2, rgba(128,128,128,0.08))',
              display: 'grid',
              gap: 4,
            }}
          >
            <span className="muted" style={{ fontSize: '0.8rem' }}>
              Bilde die <strong>{q.targetLabel}</strong> von:
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '1.65rem' }}><RubyText text={q.base.ruby} interactive={false} /></strong>
              <span className="muted" style={{ fontSize: '0.95rem' }}>({q.meaningDe})</span>
            </div>
          </div>

          {q.written ? (
            <WrittenVocabAnswer
              vocabKey={q.base.dict}
              de={q.targetLabel}
              romajiEnabled={romajiEnabled}
              check={(typed) => isWrittenFormCorrect(typed, acceptedForms(q))}
              onAnswer={handleAnswer}
            />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
              {q.choices.map((c) => {
                const mark = !picked ? null : c === q.answer ? 'matcha' : c.dict === picked.text ? 'accent' : null;
                return (
                  <button
                    key={c.dict}
                    type="button"
                    className="btn-secondary"
                    disabled={Boolean(picked)}
                    style={{
                      padding: '12px 14px',
                      fontSize: '1.05rem',
                      opacity: 1,
                      ...(mark && { borderColor: `var(--${mark})`, background: `var(--${mark}-soft)` }),
                    }}
                    onClick={() => handleAnswer(c === q.answer, c.dict)}
                  >
                    <RubyText text={c.ruby} interactive={false} />
                  </button>
                );
              })}
            </div>
          )}

          {picked && (
            <>
              <div role="status">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, color: picked.ok ? 'var(--matcha)' : 'var(--accent)' }}>
                    {picked.ok ? '✓ Richtig: ' : '✗ Richtig ist '}
                    <RubyText text={q.answer.ruby} interactive={false} />
                  </span>
                  <SpeakButton text={q.answer.kana} speed="normal" label="Anhören" compact />
                </div>
                <p className="muted" style={{ margin: '6px 0 0', fontSize: '0.9rem' }}>
                  <RubyText text={q.explanation.textDe} className="jp-prose" interactive={false} />
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn-primary" onClick={advance}>
                  Nächste Form <ChevronRight size={16} />
                </button>
                <button type="button" className="btn-ghost" onClick={() => setOpenLesson(FORM_LESSON_BY_ID.get(q.lesson)!)}>
                  <BookOpen size={15} /> Erklärung ansehen
                </button>
              </div>
            </>
          )}
        </article>
      )}
    </div>
  );
}
