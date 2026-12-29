import { JlptLevel } from '../types/grammar';
import { ExamReadiness, ReadinessArea, toPercent } from '../utils/examReadiness';

const UNITS: Record<ReadinessArea['id'], string> = {
  kanji: 'gelernt',
  vocab: 'bekannt',
  grammar: 'gemeistert',
  reading: 'Texte',
  listening: 'Übungen',
};

interface ExamReadinessCardProps {
  level: JlptLevel;
  readiness: ExamReadiness;
  /** Without them the Kanji-Trainer has not been synced yet. */
  hasKanjiData: boolean;
}

export function ExamReadinessCard({ level, readiness, hasKanjiData }: ExamReadinessCardProps) {
  const { percent, areas } = readiness;
  return (
    <article className="card stack" style={{ gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Bereit für {level}</h2>
        <strong className="readiness-percent">{percent} %</strong>
      </div>
      <ReadinessBar label={`Bereit für ${level}`} percent={percent} />
      <ul className="readiness-areas">
        {areas.map((a) => (
          <li key={a.id}>
            <span>{a.labelDe}</span>
            <span className="muted">
              {a.done}/{a.total} {UNITS[a.id]}
              {a.exam !== undefined && ` · Prüfungsfragen ${toPercent(a.exam)} %`}
            </span>
            <strong>{toPercent(a.share)} %</strong>
            <ReadinessBar label={a.labelDe} percent={toPercent(a.share)} />
          </li>
        ))}
      </ul>
      {!hasKanjiData && (
        <p className="readiness-hint">
          Vom Kanji-Trainer ist noch nichts angekommen. Melde dich in beiden Apps mit demselben Konto an, damit deine Kanji zählen.
        </p>
      )}
      <p className="muted" style={{ margin: 0, fontSize: '0.82rem' }}>
        Schätzung aus Kanji-Trainer und Bunpou-Trainer. Wortschatz, Grammatik & Lesen und Hören zählen je ein Drittel
        {level === 'N4' ? ', Kanji, Vokabeln und Grammatik aus N5 gehören dazu' : ''}.
      </p>
    </article>
  );
}

export function ReadinessBar({ label, percent }: { label: string; percent: number }) {
  return (
    <div className="progress-track" role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-fill" style={{ width: `${percent}%` }} />
    </div>
  );
}
