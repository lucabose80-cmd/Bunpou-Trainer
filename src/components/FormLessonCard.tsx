import { useMemo, useState } from 'react';
import { FormLesson } from '../data/formLessons';
import { TtsSpeed } from '../types/grammar';
import { buildFormPractice } from '../utils/formPractice';
import { stopSpeaking } from '../utils/tts';
import { RubyText } from './RubyText';
import { SpeakButton } from './SpeakButton';

interface FormLessonCardProps {
  lesson: FormLesson;
  ttsSpeed: TtsSpeed;
  doneLabel: string;
  /** Called after every practice question was answered correctly once. */
  onDone: () => void;
}

/** Explains one conjugation and lets the learner try it. Change `key` for a new lesson. */
export function FormLessonCard({ lesson, ttsSpeed, doneLabel, onDone }: FormLessonCardProps) {
  const questions = useMemo(() => buildFormPractice(lesson), [lesson]);
  const [practicing, setPracticing] = useState(false);
  // Missed questions come again at the end, until each one was right.
  const [queue, setQueue] = useState(questions);
  const [picked, setPicked] = useState<string | null>(null);

  const question = queue[0];
  const isLast = queue.length === 1 && picked === question.answer;

  const handleNext = () => {
    stopSpeaking();
    if (isLast) {
      onDone();
      return;
    }
    const [current, ...rest] = queue;
    setQueue(picked === current.answer ? rest : [...rest, current]);
    setPicked(null);
  };

  return (
    <article className="card stack">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <span className={`badge ${lesson.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{lesson.level}</span>
        <span className="badge badge-type">Form lernen · {practicing ? 'Kurz üben' : 'Erklärung'}</span>
      </div>
      <h1 style={{ margin: 0 }}>{lesson.titleDe}</h1>

      {!practicing ? (
        <>
          <p style={{ lineHeight: 1.55 }}><RubyText text={lesson.summaryDe} className="jp-prose" /></p>
          {lesson.rules.map((rule) => (
            <section key={rule.labelDe} className="form-rule">
              <strong>{rule.labelDe}</strong>
              <p className="muted"><RubyText text={rule.ruleDe} interactive={false} /></p>
              <ul>
                {rule.examples.map(([base, result]) => (
                  <li key={result}>
                    <span><RubyText text={base} interactive={false} /></span>
                    <span aria-hidden="true">→</span>
                    <strong><RubyText text={result} interactive={false} /></strong>
                    <SpeakButton text={result} speed={ttsSpeed} compact />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>
            <strong>Merkhilfe:</strong> <RubyText text={lesson.tipDe} className="jp-prose" />
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              stopSpeaking();
              setPracticing(true);
              window.scrollTo(0, 0);
            }}
          >
            Kurz üben
          </button>
        </>
      ) : (
        <>
          <p style={{ margin: 0 }}>{question.promptDe}</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '1.65rem' }}><RubyText text={question.baseRuby} interactive={false} /></strong>
            {question.meaningDe && <span className="muted">({question.meaningDe})</span>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 8 }}>
            {question.choices.map((choice) => {
              const mark = !picked ? null : choice === question.answer ? 'matcha' : choice === picked ? 'accent' : null;
              return (
                <button
                  key={choice}
                  type="button"
                  className="btn-secondary"
                  disabled={Boolean(picked)}
                  style={{
                    padding: '12px 14px',
                    opacity: 1,
                    ...(mark && { borderColor: `var(--${mark})`, background: `var(--${mark}-soft)` }),
                  }}
                  onClick={() => setPicked(choice)}
                >
                  <RubyText text={choice} interactive={false} />
                </button>
              );
            })}
          </div>
          {picked && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} role="status">
              <strong style={{ color: picked === question.answer ? 'var(--matcha)' : 'var(--accent)' }}>
                {picked === question.answer ? 'Richtig!' : 'Nicht ganz, das kommt gleich noch einmal.'}
              </strong>
              <SpeakButton text={question.answer} speed={ttsSpeed} compact />
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {picked && (
              <button type="button" className="btn-primary" onClick={handleNext}>
                {isLast ? doneLabel : 'Weiter'}
              </button>
            )}
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                stopSpeaking();
                setPracticing(false);
              }}
            >
              Erklärung ansehen
            </button>
          </div>
        </>
      )}
    </article>
  );
}
