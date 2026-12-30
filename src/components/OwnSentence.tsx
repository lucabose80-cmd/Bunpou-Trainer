import { GrammarPoint, OwnSentenceExercise } from '../types/grammar';
import { SentenceCheck } from '../utils/ownSentence/check';
import { RubyText } from './RubyText';

/** Shown instead of a verdict: the sentence is not finished, or the app cannot judge all of it. */
export function OwnSentenceNotice({ exercise, grammar, check, onDecide }: {
  exercise: OwnSentenceExercise;
  grammar?: GrammarPoint;
  check: SentenceCheck;
  onDecide: (isCorrect: boolean) => void;
}) {
  if (check.verdict !== 'unsure') {
    return (
      <div className="formation-box own-notice" role="status">
        <span>{check.messageDe}</span>
        {check.missesRule && grammar && (
          <span>
            <strong>Bildung:</strong> <RubyText text={grammar.formation} />
          </span>
        )}
        <span className="muted">Ändere deinen Satz und prüfe ihn noch einmal. Das zählt nicht als Fehler.</span>
      </div>
    );
  }
  return (
    <div className="formation-box own-notice" role="status">
      <strong>Das kann ich nicht sicher prüfen.</strong>
      <span>
        Die Regel ist drin, aber diese Stelle verstehe ich nicht:{' '}
        <span className="jp-prose">„{check.unknown.join('“, „')}“</span>
      </span>
      <span>
        Zum Vergleich: <RubyText text={exercise.displayAnswer} /> <span className="muted">({exercise.exampleDe})</span>
      </span>
      <span className="muted">Du kannst den Satz ändern oder selbst entscheiden.</span>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn-secondary" onClick={() => onDecide(true)}>Mein Satz stimmt</button>
        <button type="button" className="btn-secondary" onClick={() => onDecide(false)}>War falsch</button>
      </div>
    </div>
  );
}

/** The learner's sentence, its mistakes and one example after the verdict. */
export function OwnSentenceResult({ exercise, input, check }: {
  exercise: OwnSentenceExercise;
  input: string;
  check: SentenceCheck | null;
}) {
  return (
    <>
      {input && check && (
        <>
          <div className="feedback-form-label">Dein Satz</div>
          <div>{input}</div>
        </>
      )}
      {check && check.issues.length > 0 && (
        <ul className="own-issues">
          {check.issues.map((issue, i) => (
            <li key={i}>
              <strong>
                {issue.found}
                {issue.suggestion ? ` → ${issue.suggestion}` : ''}
              </strong>{' '}
              <RubyText text={issue.hintDe} className="jp-prose" />
            </li>
          ))}
        </ul>
      )}
      {check && check.issues.length > 0 && check.unknown.length > 0 && (
        <div className="muted own-example">Diese Stelle verstehe ich nicht: „{check.unknown.join('“, „')}“</div>
      )}
      {check?.corrected && (
        <>
          <div className="feedback-form-label">Korrigiert</div>
          <div>{check.corrected}</div>
        </>
      )}
      <div className="feedback-form-label">Beispiel</div>
      <RubyText text={exercise.displayAnswer} />
      <div className="muted own-example">{exercise.exampleDe}</div>
    </>
  );
}
