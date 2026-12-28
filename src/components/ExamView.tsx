import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, Play } from 'lucide-react';
import { EXAM_PARTS, EXAM_SECTIONS, ExamPart, examPool, ExamSection } from '../data/exam';
import { JlptLevel, ReadingPassageProgress } from '../types/grammar';
import {
  buildPractice,
  examItems,
  examPartInfo,
  ExamItem,
  loadSavedExam,
  loadSeenQuestions,
  markSeen,
  newExamsLeft,
  pickExam,
  SavedExam,
  scoreExam,
  storeExam,
} from '../utils/examEngine';
import { triggerHaptic } from '../utils/haptics';
import { ExamQuestionCard } from './ExamQuestionCard';
import { JapaneseText } from './JapaneseText';

interface ExamViewProps {
  defaultLevel: 'all' | JlptLevel;
  showFurigana: boolean;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (correct: boolean) => void;
  onComplete: (key: string, score: number, total: number) => void;
}

type Screen =
  | { name: 'menu' }
  | { name: 'practice'; part: ExamPart; seed: number }
  | { name: 'exam'; exam: SavedExam }
  | { name: 'result'; exam: SavedExam };

const newSeed = () => Math.floor(Math.random() * 2 ** 31);
const levelBadge = (level: JlptLevel) => `badge ${level === 'N5' ? 'badge-n5' : 'badge-n4'}`;

function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function ExamView({
  defaultLevel,
  showFurigana,
  readingProgress,
  hapticsEnabled,
  onRecordAnswer,
  onComplete,
}: ExamViewProps) {
  const [level, setLevel] = useState<JlptLevel>(defaultLevel === 'N4' ? 'N4' : 'N5');
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });

  if (screen.name === 'practice') {
    return (
      <ExamPractice
        key={screen.seed}
        level={level}
        part={screen.part}
        seed={screen.seed}
        showFurigana={showFurigana}
        hapticsEnabled={hapticsEnabled}
        onRecordAnswer={onRecordAnswer}
        onComplete={onComplete}
        onRestart={() => setScreen({ ...screen, seed: newSeed() })}
        onClose={() => setScreen({ name: 'menu' })}
      />
    );
  }

  if (screen.name === 'exam') {
    return (
      <ExamRun
        initial={screen.exam}
        showFurigana={showFurigana}
        onCancel={() => {
          storeExam(null);
          setScreen({ name: 'menu' });
        }}
        onPause={() => setScreen({ name: 'menu' })}
        onFinish={(exam) => {
          storeExam(null);
          const built = examItems(exam);
          // The result shows every solution, also of questions left open.
          markSeen(exam.questionIds);
          for (const item of Object.values(built).flat()) {
            if (exam.answers[item.id] !== undefined) onRecordAnswer(exam.answers[item.id] === item.correct);
          }
          onComplete(`exam:${exam.level}`, scoreExam(exam.level, built, exam.answers).totalPoints, 180);
          setScreen({ name: 'result', exam });
        }}
      />
    );
  }

  if (screen.name === 'result') {
    return <ExamResult exam={screen.exam} showFurigana={showFurigana} onClose={() => setScreen({ name: 'menu' })} />;
  }

  const saved = loadSavedExam();
  const best = readingProgress[`exam:${level}`];
  const newExams = newExamsLeft(level, loadSeenQuestions());
  const start = () => {
    if (saved && !window.confirm(`Die angefangene ${saved.level}-Prüfung verwerfen und neu beginnen?`)) return;
    const seed = newSeed();
    const exam: SavedExam = {
      level,
      questionIds: pickExam(level, seed, loadSeenQuestions()),
      seed,
      section: 'vocab',
      remainingSeconds: EXAM_SECTIONS[0].minutes[level] * 60,
      answers: {},
      played: [],
    };
    storeExam(exam);
    setScreen({ name: 'exam', exam });
  };

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span className="muted" style={{ fontSize: '0.82rem' }}>Aufgaben wie in der JLPT-Prüfung, Fragen auf Japanisch.</span>
        <div className="segmented" role="group" aria-label="Level wählen">
          {(['N5', 'N4'] as const).map((lvl) => (
            <button key={lvl} type="button" className={level === lvl ? 'active' : ''} onClick={() => setLevel(lvl)}>
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <article className="card stack" style={{ gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{level}-Prüfung simulieren</h2>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
            Drei Teile mit Zeitlimit, Lösungen erst am Ende. Aufbau und Zeiten sind an den JLPT angelehnt.
          </p>
        </div>
        <ul className="exam-sections">
          {EXAM_SECTIONS.map((s) => {
            const questions = EXAM_PARTS.filter((p) => p.section === s.id).reduce((sum, p) => sum + p.count[level], 0);
            return (
              <li key={s.id}>
                <span>{s.labelDe}</span>
                <span className="muted">{questions} Fragen · {s.minutes[level]} Min.</span>
              </li>
            );
          })}
        </ul>
        <span className="muted" style={{ fontSize: '0.82rem' }}>
          {newExams > 0
            ? `Jede Prüfung wird neu zusammengestellt. Noch ${newExams === 1 ? 'eine Prüfung' : `${newExams} Prüfungen`} ganz ohne bekannte Fragen.`
            : 'Jede Prüfung wird neu zusammengestellt. Neue Fragen kommen zuerst, dann die, die am längsten her sind.'}
        </span>
        {best && <span className="muted" style={{ fontSize: '0.82rem' }}>Bestes Ergebnis: etwa {best.bestScore} von 180 Punkten</span>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {saved && (
            <button type="button" className="btn-primary" onClick={() => setScreen({ name: 'exam', exam: saved })}>
              <Play size={16} /> {saved.level}-Prüfung fortsetzen
            </button>
          )}
          <button type="button" className={saved ? 'btn-secondary' : 'btn-primary'} onClick={start}>
            {!saved && <Play size={16} />} {saved ? 'Neu beginnen' : 'Prüfung starten'}
          </button>
        </div>
      </article>

      {EXAM_SECTIONS.map((s) => (
        <section key={s.id} className="stack" style={{ gap: 8 }}>
          <h2 style={{ margin: '6px 0 0', fontSize: '1rem' }}>{s.labelDe} einzeln üben</h2>
          <div className="exam-part-list">
            {EXAM_PARTS.filter((p) => p.section === s.id && p.count[level] > 0).map((p) => {
              const progress = readingProgress[`exam:${level}:${p.id}`];
              const available = examPool().filter((q) => q.level === level && q.part === p.id).length;
              return (
                <button
                  key={p.id}
                  type="button"
                  className="exam-part"
                  onClick={() => setScreen({ name: 'practice', part: p.id, seed: newSeed() })}
                >
                  <span>
                    <strong>{p.labelDe}</strong>
                    <small className="muted">
                      <JapaneseText text={p.labelJp} showFurigana={false} interactive={false} />
                    </small>
                  </span>
                  <span className="muted">
                    {progress ? `Bestes: ${progress.bestScore}/${progress.total}` : `${available} Fragen`}
                    <ChevronRight size={16} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function ExamPractice({
  level,
  part,
  seed,
  showFurigana,
  hapticsEnabled,
  onRecordAnswer,
  onComplete,
  onRestart,
  onClose,
}: {
  level: JlptLevel;
  part: ExamPart;
  seed: number;
  showFurigana: boolean;
  hapticsEnabled: boolean;
  onRecordAnswer: (correct: boolean) => void;
  onComplete: (key: string, score: number, total: number) => void;
  onRestart: () => void;
  onClose: () => void;
}) {
  const items = useMemo(() => buildPractice(level, part, seed, loadSeenQuestions()), [level, part, seed]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [index, setIndex] = useState(0);
  const item = items[index];
  const score = items.filter((q) => answers[q.id] === q.correct).length;

  const pick = (choice: number) => {
    if (answers[item.id] !== undefined) return;
    const correct = choice === item.correct;
    setAnswers({ ...answers, [item.id]: choice });
    markSeen([item.id]);
    triggerHaptic(correct ? 'success' : 'error', hapticsEnabled);
    onRecordAnswer(correct);
    if (index === items.length - 1) onComplete(`exam:${level}:${part}`, score + (correct ? 1 : 0), items.length);
  };

  return (
    <div className="stack">
      <button type="button" className="btn-ghost" style={{ width: 'fit-content', paddingLeft: 0 }} onClick={onClose}>
        <ArrowLeft size={16} /> Zur Übersicht
      </button>
      <article className="card stack" style={{ gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <span>
            <span className={levelBadge(level)}>{level}</span> <strong>{examPartInfo(part).labelDe}</strong>
          </span>
          {item && <span className="muted">{index + 1}/{items.length}</span>}
        </div>
        {item ? (
          <>
            <ExamQuestionCard
              item={item}
              picked={answers[item.id]}
              revealed={answers[item.id] !== undefined}
              showFurigana={showFurigana}
              onPick={pick}
            />
            {answers[item.id] !== undefined && (
              <button type="button" className="btn-primary" onClick={() => setIndex(index + 1)}>
                {index === items.length - 1 ? 'Ergebnis ansehen' : 'Weiter'} <ChevronRight size={16} />
              </button>
            )}
          </>
        ) : (
          <>
            <h2 style={{ margin: 0 }}>{score} von {items.length} richtig</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn-primary" onClick={onRestart}>Nochmal üben</button>
              <button type="button" className="btn-secondary" onClick={onClose}>Zur Übersicht</button>
            </div>
          </>
        )}
      </article>
    </div>
  );
}

function ExamRun({
  initial,
  showFurigana,
  onCancel,
  onPause,
  onFinish,
}: {
  initial: SavedExam;
  showFurigana: boolean;
  onCancel: () => void;
  onPause: () => void;
  onFinish: (exam: SavedExam) => void;
}) {
  const [exam, setExam] = useState(initial);
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(initial.remainingSeconds);
  const deadlineRef = useRef(Date.now() + initial.remainingSeconds * 1000);
  const built = useMemo(() => examItems(initial), [initial]);

  const items: ExamItem[] = built[exam.section];
  const item = items[index];
  const sectionIndex = EXAM_SECTIONS.findIndex((s) => s.id === exam.section);
  const section = EXAM_SECTIONS[sectionIndex];
  const open = items.filter((q) => exam.answers[q.id] === undefined).length;

  const secondsLeft = () => Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));

  const update = (changes: Partial<SavedExam>) => {
    setExam((prev) => ({ ...prev, ...changes }));
  };

  const finishSection = () => {
    const next = EXAM_SECTIONS[sectionIndex + 1];
    if (!next) {
      onFinish(exam);
      return;
    }
    const seconds = next.minutes[exam.level] * 60;
    deadlineRef.current = Date.now() + seconds * 1000;
    setRemaining(seconds);
    setIndex(0);
    update({ section: next.id, remainingSeconds: seconds });
  };

  useEffect(() => {
    const timer = setInterval(() => setRemaining(secondsLeft()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (remaining <= 0) finishSection();
    else storeExam({ ...exam, remainingSeconds: remaining });
  }, [remaining, exam]);

  return (
    <div className="stack">
      <div className="exam-bar">
        <span>
          <span className={levelBadge(exam.level)}>{exam.level}</span> <strong>{section.labelDe}</strong>
          <span className="muted"> · Teil {sectionIndex + 1}/3</span>
        </span>
        <span className="exam-clock" data-low={remaining <= 120} role="timer">
          <Clock size={15} /> {formatTime(remaining)}
        </span>
      </div>

      <div className="exam-numbers" role="group" aria-label="Frage wählen">
        {items.map((q, i) => (
          <button
            key={q.id}
            type="button"
            aria-label={`Frage ${i + 1}${exam.answers[q.id] === undefined ? '' : ', beantwortet'}`}
            aria-current={i === index}
            data-done={exam.answers[q.id] !== undefined}
            onClick={() => setIndex(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <article className="card">
        <ExamQuestionCard
          key={item.id}
          item={item}
          picked={exam.answers[item.id]}
          revealed={false}
          showFurigana={showFurigana}
          onPick={(choice) => {
            markSeen([item.id]);
            update({ answers: { ...exam.answers, [item.id]: choice } });
          }}
          playOnce={{
            played: exam.played.includes(item.id),
            onPlayed: () => setExam((prev) => ({ ...prev, played: [...prev.played, item.id] })),
          }}
        />
      </article>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        <button type="button" className="btn-secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <ChevronLeft size={16} /> Zurück
        </button>
        {index < items.length - 1 ? (
          <button type="button" className="btn-primary" onClick={() => setIndex(index + 1)}>
            Weiter <ChevronRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              if (open === 0 || window.confirm(`${open} Fragen sind noch offen. Teil trotzdem abgeben?`)) finishSection();
            }}
          >
            {sectionIndex === EXAM_SECTIONS.length - 1 ? 'Prüfung abgeben' : 'Teil abgeben'}
          </button>
        )}
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button type="button" className="btn-ghost" onClick={onPause}>Pausieren</button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            if (window.confirm('Prüfung abbrechen? Deine Antworten gehen verloren.')) onCancel();
          }}
        >
          Abbrechen
        </button>
      </div>
    </div>
  );
}

function ExamResult({ exam, showFurigana, onClose }: { exam: SavedExam; showFurigana: boolean; onClose: () => void }) {
  const built = useMemo(() => examItems(exam), [exam]);
  const score = scoreExam(exam.level, built, exam.answers);
  const [openId, setOpenId] = useState<string | null>(null);
  const wrong = (section: ExamSection) => built[section].filter((q) => exam.answers[q.id] !== q.correct);

  return (
    <div className="stack">
      <article className="card stack" style={{ gap: 12 }}>
        <div>
          <span className={levelBadge(exam.level)}>{exam.level}</span>
          <h2 style={{ margin: '6px 0 0' }}>
            Etwa {score.totalPoints} von 180 Punkten: {score.passed ? 'bestanden' : 'noch nicht bestanden'}
          </h2>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
            Nötig sind {score.passPoints} Punkte, davon mindestens 38 in Sprache und Lesen (du: {score.languagePoints}) und
            19 im Hören (du: {score.listeningPoints}). Die echte Prüfung gewichtet Fragen nach Schwierigkeit, deshalb ist das eine Schätzung.
          </p>
        </div>
        <ul className="exam-sections">
          {EXAM_SECTIONS.map((s) => (
            <li key={s.id}>
              <span>{s.labelDe}</span>
              <span>{score.sections[s.id].correct}/{score.sections[s.id].total} richtig</span>
            </li>
          ))}
        </ul>
        <button type="button" className="btn-primary" onClick={onClose}>Zur Übersicht</button>
      </article>

      {EXAM_SECTIONS.map((s) => {
        const items = wrong(s.id);
        if (items.length === 0) return null;
        return (
          <section key={s.id} className="stack" style={{ gap: 8 }}>
            <h2 style={{ margin: '6px 0 0', fontSize: '1rem' }}>{s.labelDe}: {items.length} zum Nachsehen</h2>
            {items.map((q) => (
              <article key={q.id} className="card" style={{ padding: 0 }}>
                <button
                  type="button"
                  className="exam-part"
                  aria-expanded={openId === q.id}
                  onClick={() => setOpenId(openId === q.id ? null : q.id)}
                >
                  <span>
                    <strong>{examPartInfo(q.part).labelDe}</strong>
                    <small className="muted">
                      <JapaneseText text={q.prompt.replace(/[{}]/g, '')} showFurigana={false} interactive={false} />
                    </small>
                  </span>
                  <ChevronRight size={16} style={{ transform: openId === q.id ? 'rotate(90deg)' : undefined }} />
                </button>
                {openId === q.id && (
                  <div style={{ padding: '4px 16px 16px' }}>
                    <ExamQuestionCard item={q} picked={exam.answers[q.id]} revealed showFurigana={showFurigana} />
                  </div>
                )}
              </article>
            ))}
          </section>
        );
      })}
    </div>
  );
}
