import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, Play } from 'lucide-react';
import { EXAM_PARTS, EXAM_SECTIONS, ExamPart, ExamSection } from '../data/exam';
import { GrammarProgress, JlptLevel, ReadingPassageProgress, VocabProgress } from '../types/grammar';
import {
  buildPractice,
  examItems,
  examPartInfo,
  ExamItem,
  loadSavedExam,
  loadSeenQuestions,
  markSeen,
  pickExam,
  SavedExam,
  scoreExam,
  storeExam,
} from '../utils/examEngine';
import { examReadiness, examSectionKey as sectionKey } from '../utils/examReadiness';
import { triggerHaptic } from '../utils/haptics';
import { ExamQuestionCard } from './ExamQuestionCard';
import { ExamReadinessCard } from './ExamReadinessCard';
import { JapaneseText } from './JapaneseText';

interface ExamViewProps {
  defaultLevel: 'all' | JlptLevel;
  showFurigana: boolean;
  readingProgress: Record<string, ReadingPassageProgress>;
  knownKanji: Set<string>;
  vocabKnowledge: Record<string, VocabProgress>;
  grammarProgress: Record<string, GrammarProgress>;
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
const sectionInfo = (id: ExamSection) => EXAM_SECTIONS.find((s) => s.id === id)!;
const sectionSize = (level: JlptLevel, id: ExamSection) =>
  EXAM_PARTS.filter((p) => p.section === id).reduce((sum, p) => sum + p.count[level], 0);
const isWholeExam = (exam: SavedExam) => exam.sections.length === EXAM_SECTIONS.length;
const examTitle = (exam: SavedExam) =>
  isWholeExam(exam) ? `${exam.level}-Prüfung` : `${exam.level}-Teil „${sectionInfo(exam.sections[0]).labelDe}“`;
const levelBadge = (level: JlptLevel) => `badge ${level === 'N5' ? 'badge-n5' : 'badge-n4'}`;

function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function ExamView({
  defaultLevel,
  showFurigana,
  readingProgress,
  knownKanji,
  vocabKnowledge,
  grammarProgress,
  hapticsEnabled,
  onRecordAnswer,
  onComplete,
}: ExamViewProps) {
  const [level, setLevel] = useState<JlptLevel>(defaultLevel === 'N4' ? 'N4' : 'N5');
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });

  const readiness = useMemo(
    () => examReadiness(level, { knownKanji, vocabKnowledge, grammarProgress, readingProgress }),
    [level, knownKanji, vocabKnowledge, grammarProgress, readingProgress],
  );

  // Result and menu start at the top, even if the last button was far down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.name]);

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
          const items = Object.values(built).flat();
          markSeen(items);
          for (const item of items) {
            if (exam.answers[item.id] !== undefined) onRecordAnswer(exam.answers[item.id] === item.correct);
          }
          const score = scoreExam(exam.level, built, exam.answers);
          if (isWholeExam(exam)) onComplete(`exam:${exam.level}`, score.totalPoints, 180);
          for (const id of exam.sections) onComplete(sectionKey(exam.level, id), score.sections[id].correct, score.sections[id].total);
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
  const start = (sections: ExamSection[]) => {
    if (saved && !window.confirm(`${examTitle(saved)} ist noch nicht fertig. Verwerfen und neu beginnen?`)) return;
    const seed = newSeed();
    const exam: SavedExam = {
      level,
      questionIds: pickExam(level, seed, loadSeenQuestions(), sections),
      seed,
      sections,
      section: sections[0],
      remainingSeconds: sectionInfo(sections[0]).minutes[level] * 60,
      answers: {},
      played: [],
    };
    storeExam(exam);
    setScreen({ name: 'exam', exam });
  };

  const sectionBest = (id: ExamSection) => {
    const progress = readingProgress[sectionKey(level, id)];
    return progress ? `Bestes: ${progress.bestScore}/${progress.total}` : '';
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

      <ExamReadinessCard level={level} readiness={readiness} hasKanjiData={knownKanji.size > 0} />

      <article className="card stack" style={{ gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{level}-Prüfung simulieren</h2>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
            Drei Teile mit Zeitlimit, Lösungen erst am Ende. Aufbau und Zeiten sind an den JLPT angelehnt.
          </p>
        </div>
        <ul className="exam-sections">
          {EXAM_SECTIONS.map((s) => (
            <li key={s.id}>
              <span>{s.labelDe}</span>
              <span className="muted">{sectionSize(level, s.id)} Fragen · {s.minutes[level]} Min.</span>
            </li>
          ))}
        </ul>
        <span className="muted" style={{ fontSize: '0.82rem' }}>
          Jede Prüfung wird neu erzeugt, so oft du willst. Wörter und Grammatik kommen dabei in neuen Sätzen wieder.
        </span>
        {best && <span className="muted" style={{ fontSize: '0.82rem' }}>Bestes Ergebnis: etwa {best.bestScore} von 180 Punkten</span>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {saved && (
            <button type="button" className="btn-primary" onClick={() => setScreen({ name: 'exam', exam: saved })}>
              <Play size={16} /> {examTitle(saved)} fortsetzen
            </button>
          )}
          <button type="button" className={saved ? 'btn-secondary' : 'btn-primary'} onClick={() => start(EXAM_SECTIONS.map((s) => s.id))}>
            {!saved && <Play size={16} />} {saved ? 'Neu beginnen' : 'Prüfung starten'}
          </button>
        </div>
      </article>

      {EXAM_SECTIONS.map((s) => (
        <section key={s.id} className="stack" style={{ gap: 8 }}>
          <h2 style={{ margin: '6px 0 0', fontSize: '1rem' }}>{s.labelDe}</h2>
          <div className="exam-part-list">
            <button type="button" className="exam-part" onClick={() => start([s.id])}>
              <span>
                <strong>Nur diesen Teil prüfen</strong>
                <small className="muted">{sectionSize(level, s.id)} Fragen · {s.minutes[level]} Min. Zeitlimit</small>
              </span>
              <span className="muted">
                {sectionBest(s.id)}
                <ChevronRight size={16} />
              </span>
            </button>
            {EXAM_PARTS.filter((p) => p.section === s.id && p.count[level] > 0).map((p) => {
              const progress = readingProgress[`exam:${level}:${p.id}`];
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
                    {progress ? `Bestes: ${progress.bestScore}/${progress.total}` : '10 Fragen üben'}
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
    markSeen([item]);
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
  const sectionIndex = exam.sections.indexOf(exam.section);
  const section = sectionInfo(exam.section);
  const open = items.filter((q) => exam.answers[q.id] === undefined).length;

  const secondsLeft = () => Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));

  const update = (changes: Partial<SavedExam>) => {
    setExam((prev) => ({ ...prev, ...changes }));
  };

  const finishSection = () => {
    const next = exam.sections[sectionIndex + 1];
    if (!next) {
      onFinish(exam);
      return;
    }
    const seconds = sectionInfo(next).minutes[exam.level] * 60;
    deadlineRef.current = Date.now() + seconds * 1000;
    setRemaining(seconds);
    setIndex(0);
    update({ section: next, remainingSeconds: seconds });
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
          {exam.sections.length > 1 && <span className="muted"> · Teil {sectionIndex + 1}/{exam.sections.length}</span>}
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
            markSeen([item]);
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
            {sectionIndex === exam.sections.length - 1 ? 'Prüfung abgeben' : 'Teil abgeben'}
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
          {isWholeExam(exam) ? (
            <>
              <h2 style={{ margin: '6px 0 0' }}>
                Etwa {score.totalPoints} von 180 Punkten: {score.passed ? 'bestanden' : 'noch nicht bestanden'}
              </h2>
              <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
                Nötig sind {score.passPoints} Punkte, davon mindestens 38 in Sprache und Lesen (du: {score.languagePoints}) und
                19 im Hören (du: {score.listeningPoints}). Die echte Prüfung gewichtet Fragen nach Schwierigkeit, deshalb ist das eine Schätzung.
              </p>
            </>
          ) : (
            <>
              <h2 style={{ margin: '6px 0 0' }}>
                {sectionInfo(exam.section).labelDe}: {score.sections[exam.section].correct} von {score.sections[exam.section].total} richtig
              </h2>
              <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
                Bestanden oder nicht zeigt nur die ganze Prüfung mit allen drei Teilen.
              </p>
            </>
          )}
        </div>
        <ul className="exam-sections">
          {EXAM_SECTIONS.filter((s) => exam.sections.includes(s.id)).map((s) => (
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
