import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, Eye, EyeOff, Sparkles, Volume2 } from 'lucide-react';
import { LISTENING_BANK, ListeningExercise } from '../data/listeningBank';
import { JlptLevel, ReadingPassageProgress } from '../types/grammar';
import { triggerHaptic } from '../utils/haptics';
import { generateJapaneseListening } from '../utils/practiceGenerators';
import { speakJapanese } from '../utils/tts';
import { JapaneseText } from './JapaneseText';

interface ListeningTrainerViewProps {
  defaultLevel: 'all' | JlptLevel;
  showFurigana: boolean;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (correct: boolean) => void;
  onCompleteListening: (key: string, correct: boolean) => void;
}

export function ListeningTrainerView({
  defaultLevel,
  showFurigana,
  readingProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompleteListening,
}: ListeningTrainerViewProps) {
  const [level, setLevel] = useState<'all' | JlptLevel>(defaultLevel);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generatedItem, setGeneratedItem] = useState<ListeningExercise | null>(null);
  const [genSeed, setGenSeed] = useState(1);
  const [picked, setPicked] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);

  const pool = useMemo(
    () => (level === 'all' ? LISTENING_BANK : LISTENING_BANK.filter((i) => i.level === level)),
    [level],
  );

  const currentIdx = Math.max(0, pool.findIndex((i) => i.id === selectedId));
  const item = generatedItem ?? pool[currentIdx] ?? pool[0];
  const progressKey = `listen:${item.id}`;
  const isDone = Boolean(readingProgress[progressKey]?.passed);
  const isCorrect = picked === item.answer;

  const selectItem = (id: string) => {
    setGeneratedItem(null);
    setSelectedId(id);
    setPicked(null);
    setShowTranscript(false);
  };

  const generateFresh = () => {
    const target: JlptLevel = level === 'all' ? (genSeed % 2 === 0 ? 'N5' : 'N4') : level;
    setGeneratedItem(generateJapaneseListening(target, Date.now() + genSeed));
    setGenSeed((s) => s + 1);
    setPicked(null);
    setShowTranscript(false);
  };

  const handleNext = () => {
    if (generatedItem) {
      generateFresh();
      return;
    }
    const next = pool[(currentIdx + 1) % pool.length];
    if (next) selectItem(next.id);
  };

  const handlePick = (choice: string) => {
    if (picked) return;
    const ok = choice === item.answer;
    setPicked(choice);
    setShowTranscript(true);
    triggerHaptic(ok ? 'success' : 'error', hapticsEnabled);
    onRecordAnswer(ok);
    onCompleteListening(progressKey, ok);
  };

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="muted" style={{ fontSize: '0.82rem' }}>
            Erst anhören (ohne Text), dann antworten.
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
                setGeneratedItem(null);
                setSelectedId(null);
                setPicked(null);
                setShowTranscript(false);
              }}
            >
              {lvl === 'all' ? 'Alle' : lvl}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {pool.map((p, idx) => {
          const done = Boolean(readingProgress[`listen:${p.id}`]?.passed);
          const active = !generatedItem && p.id === item.id;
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
              onClick={() => selectItem(p.id)}
            >
              {idx + 1} {done ? '✓' : ''}
            </button>
          );
        })}
      </div>

      <article className="card stack" style={{ gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
              <span className={`badge ${item.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{item.level}</span>
              <span className="muted" style={{ fontSize: '0.78rem' }}>{item.situationDe}</span>
              {isDone && (
                <span className="badge badge-mastered">
                  <CheckCircle2 size={12} /> Gelöst
                </span>
              )}
            </div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{item.titleDe}</h2>
          </div>
        </div>

        <div
          style={{
            padding: '16px',
            borderRadius: 12,
            background: 'var(--surface-2, rgba(128,128,128,0.08))',
            display: 'grid',
            gap: 12,
          }}
        >
          <strong style={{ fontSize: '1rem' }}>{item.questionDe}</strong>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => speakJapanese(item.spokenJp, 'normal')}
            >
              <Volume2 size={16} /> Anhören
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => speakJapanese(item.spokenJp, 'slow')}
            >
              <Volume2 size={15} /> Langsam
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setShowTranscript((v) => !v)}
            >
              {showTranscript ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{showTranscript ? 'Text verbergen' : 'Text zeigen'}</span>
            </button>
          </div>
          {showTranscript && (
            <div style={{ fontSize: '1.05rem', lineHeight: 2.0, paddingTop: 6, borderTop: '1px solid var(--border, rgba(128,128,128,0.18))' }}>
              <JapaneseText text={item.transcriptRuby} showFurigana={showFurigana} />
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gap: 8 }}>
          {item.choices.map((c) => {
            const isPicked = picked === c;
            const isRight = c === item.answer;
            return (
              <button
                key={c}
                type="button"
                className="btn-secondary"
                style={{
                  padding: '11px 14px',
                  textAlign: 'left',
                  borderColor: picked
                    ? isRight
                      ? 'var(--matcha, #16a34a)'
                      : isPicked
                        ? 'var(--accent, #dc2626)'
                        : undefined
                    : undefined,
                  background: picked
                    ? isRight
                      ? 'var(--matcha-soft, rgba(22,163,74,0.14))'
                      : isPicked
                        ? 'rgba(220,38,38,0.12)'
                        : undefined
                    : undefined,
                }}
                onClick={() => handlePick(c)}
              >
                {c}
              </button>
            );
          })}
        </div>

        {picked && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.86rem' }}>
              <strong style={{ color: isCorrect ? 'var(--matcha, #16a34a)' : 'var(--accent)' }}>
                {isCorrect ? '✓ Richtig! ' : `✗ Richtig wäre: ${item.answer}. `}
              </strong>
              <span className="muted">{item.explanationDe}</span>
            </div>
            <button type="button" className="btn-primary" onClick={handleNext}>
              Nächste <ChevronRight size={16} />
            </button>
          </div>
        )}
      </article>
    </div>
  );
}
