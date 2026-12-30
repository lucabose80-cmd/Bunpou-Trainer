import { CheckCircle2, HelpCircle, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FULL_VOCAB_LIST, VocabLevel } from '../data/vocabBank';
import { VocabProgress, TtsSpeed } from '../types/grammar';
import { triggerHaptic } from '../utils/haptics';
import { getVocabDueAt } from '../utils/sharedVocabCount';
import { getVocabProgress, isVocabDue, isVocabKnown } from '../utils/vocabKnowledge';
import { getGlossParts } from '../utils/vocabWriting';
import { KanaCheatSheetModal } from './KanaCheatSheetModal';
import { rubyToKana } from '../utils/rubyParser';
import { RubyText } from './RubyText';
import { SpeakButton } from './SpeakButton';
import { WrittenVocabAnswer } from './WrittenVocabAnswer';

type StatusFilter = 'all' | 'known' | 'learning' | 'new';

interface VocabViewProps {
  vocabKnowledge: Record<string, VocabProgress>;
  ttsSpeed: TtsSpeed;
  onToggleKnown: (key: string, known: boolean) => void;
  synced: boolean;
  hapticsEnabled?: boolean;
  romajiEnabled: boolean;
  onVocabQuiz: (key: string, isCorrect: boolean, written: boolean) => void;
  onRecordAnswer?: (correct: boolean) => void;
}

export interface VocabRow {
  key: string;
  ruby: string;
  de: string;
  level: string;
  status: 'known' | 'learning' | 'new';
  progress: VocabProgress;
  /** Known, but it is time to repeat it. */
  due?: boolean;
}

interface VocabQuizQuestion {
  key: string;
  ruby: string;
  de: string;
  choices: string[];
  /** A repeated word is asked the other way round: German to Japanese, written. */
  written: boolean;
}

const levelLabel = (level: string) => (level === 'Extra' ? 'Zusatz' : level);

const getSortDate = ({ due, progress }: VocabRow) => (due ? getVocabDueAt(progress) : progress.lastSeenAt) ?? '';

/** Mehr noch nie gesehene Wörter stellt ein Quiz nicht auf einmal vor. */
const MAX_NEW_QUIZ_WORDS = 5;

export function buildVocabQuiz(rows: VocabRow[], levelFilter: 'all' | VocabLevel, seed: number, count = 10, maxNew = count): VocabQuizQuestion[] {
  const pool = rows.filter((r) => r.level !== 'SYNC' && (levelFilter === 'all' || r.level === levelFilter));
  if (pool.length < 4) return [];
  const rank = (r: VocabRow) => (r.due ? 0 : r.status === 'learning' ? 1 : r.status === 'new' ? 2 : 3);
  // Inside each status the words not seen for longest come first. Ties are shuffled,
  // otherwise every quiz asks the same first new words.
  const sorted = pool
    .map((row) => ({ row, order: Math.random() }))
    .sort(
      (a, b) =>
        rank(a.row) - rank(b.row) ||
        getSortDate(a.row).localeCompare(getSortDate(b.row)) ||
        a.order - b.order,
    )
    .map((entry) => entry.row);
  const tooNew = sorted.filter((row) => row.status === 'new').slice(maxNew);
  const picked = sorted.filter((row) => !tooNew.includes(row)).slice(0, count);
  return picked.map((item, qi) => {
    const distractors: string[] = [];
    const taken = new Set(getGlossParts(item.de));
    let cursor = (seed + qi * 17 + 3) % pool.length;
    let guard = 0;
    while (distractors.length < 3 && guard < pool.length * 2) {
      const cand = pool[cursor % pool.length];
      // 暑い and 厚い look the same in hiragana, so both meanings would be right.
      if (cand && rubyToKana(cand.ruby) !== rubyToKana(item.ruby) && !getGlossParts(cand.de).some((part) => taken.has(part))) {
        getGlossParts(cand.de).forEach((part) => taken.add(part));
        distractors.push(cand.de);
      }
      cursor += 1 + ((seed * 7 + distractors.length * 31) % 53);
      guard += 1;
    }
    const choices = [item.de, ...distractors].sort((a, b) => a.localeCompare(b));
    return { key: item.key, ruby: item.ruby, de: item.de, choices, written: Boolean(item.due && item.progress.review) };
  });
}

export function VocabView({
  vocabKnowledge,
  ttsSpeed,
  onToggleKnown,
  synced,
  hapticsEnabled = false,
  romajiEnabled,
  onVocabQuiz,
  onRecordAnswer,
}: VocabViewProps) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | VocabLevel>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(60);
  const [kanaOpen, setKanaOpen] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [quizSeed, setQuizSeed] = useState(1);
  const [quizQuestions, setQuizQuestions] = useState<VocabQuizQuestion[]>([]);
  const [quizNewWords, setQuizNewWords] = useState<VocabQuizQuestion[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const rows = useMemo<VocabRow[]>(() => {
    const byKey = new Map<string, VocabRow>();

    for (const item of FULL_VOCAB_LIST) {
      const progress = getVocabProgress(vocabKnowledge, item.jp);
      const known = isVocabKnown(vocabKnowledge, item.jp);
      const status = known
        ? 'known'
        : progress.exposures > 0 || progress.lookups > 0
          ? 'learning'
          : 'new';
      byKey.set(item.jp, {
        key: item.jp,
        ruby: item.ruby,
        de: item.de,
        level: item.level,
        status,
        progress,
        due: isVocabDue(vocabKnowledge, item.jp),
      });
    }

    // Include extra words synced from Kanji-Trainer or lookups outside base dictionary
    for (const [key, progress] of Object.entries(vocabKnowledge)) {
      if (byKey.has(key)) continue;
      const known = isVocabKnown(vocabKnowledge, key);
      const status = known
        ? 'known'
        : progress.exposures > 0 || progress.lookups > 0
          ? 'learning'
          : 'new';
      byKey.set(key, {
        key,
        ruby: key,
        de: 'Aus Kanji-Trainer / Übung',
        level: 'SYNC',
        status,
        progress,
      });
    }

    return Array.from(byKey.values());
  }, [vocabKnowledge]);

  const counts = useMemo(
    () => ({
      known: rows.filter((r) => r.status === 'known').length,
      learning: rows.filter((r) => r.status === 'learning').length,
      new: rows.filter((r) => r.status === 'new').length,
      due: rows.filter((r) => r.due).length,
    }),
    [rows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (levelFilter !== 'all' && r.level !== levelFilter) return false;
      if (filter !== 'all' && r.status !== filter) return false;
      if (!q) return true;
      return r.key.toLowerCase().includes(q) || rubyToKana(r.ruby).includes(q) || r.de.toLowerCase().includes(q);
    });
  }, [rows, filter, levelFilter, query]);

  const visibleRows = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visibleRows.length;

  const startQuiz = () => {
    const nextSeed = quizSeed + 1;
    setQuizSeed(nextSeed);
    const questions = buildVocabQuiz(rows, levelFilter, nextSeed, 10, MAX_NEW_QUIZ_WORDS);
    const isNew = new Set(rows.filter((r) => r.status === 'new').map((r) => r.key));
    setQuizQuestions(questions);
    setQuizNewWords(questions.filter((q) => isNew.has(q.key)));
    setQuizIdx(0);
    setQuizPicked(null);
    setQuizScore(0);
    setQuizActive(true);
  };

  const currentQuizQ = quizQuestions[quizIdx];
  const quizDone = quizActive && quizQuestions.length > 0 && quizIdx >= quizQuestions.length;

  const handleQuizPick = (choice: string) => {
    if (!currentQuizQ || quizPicked) return;
    const ok = choice === currentQuizQ.de;
    setQuizPicked(choice);
    if (ok) setQuizScore((s) => s + 1);
    onVocabQuiz(currentQuizQ.key, ok, currentQuizQ.written);
    onRecordAnswer?.(ok);
    triggerHaptic(ok ? 'success' : 'error', hapticsEnabled);
  };

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h1>Vokabel-Status</h1>
          <p className="muted">
            {counts.known} bekannt · {counts.learning} am Lernen · {counts.new} neu
            {counts.due > 0 && ` · ${counts.due} zur Wiederholung`}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={quizActive ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '6px 11px', fontSize: '0.78rem' }}
            onClick={() => (quizActive ? setQuizActive(false) : startQuiz())}
          >
            <HelpCircle size={14} /> {quizActive ? 'Quiz schließen' : 'Vokabel-Quiz'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '6px 11px', fontSize: '0.78rem' }}
            onClick={() => setKanaOpen(true)}
          >
            あ/ア Kana
          </button>
          {synced && <span className="sync-pill">Sync aktiv</span>}
        </div>
      </div>

      {quizActive && (
        <section className="card stack" style={{ gap: 12 }}>
          {quizQuestions.length === 0 ? (
            <p className="muted">Zu wenig Vokabeln für ein Quiz in diesem Filter.</p>
          ) : quizNewWords.length > 0 ? (
            <>
              <h2 style={{ margin: 0 }}>{quizNewWords.length === 1 ? 'Neues Wort' : 'Neue Wörter'}</h2>
              <p className="muted" style={{ margin: 0, fontSize: '0.86rem' }}>
                Schau sie dir kurz an, danach fragt das Quiz sie ab.
              </p>
              {quizNewWords.map((q) => (
                <div key={q.key} style={{ background: 'var(--surface-2)', padding: '8px 12px', borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span>
                    <strong><RubyText text={q.ruby} interactive={false} /></strong>
                    <span className="muted" style={{ display: 'block', fontSize: '0.88rem' }}>{q.de}</span>
                  </span>
                  <SpeakButton text={q.ruby} speed={ttsSpeed} compact />
                </div>
              ))}
              <button type="button" className="btn-primary" onClick={() => setQuizNewWords([])}>
                Quiz starten
              </button>
            </>
          ) : quizDone ? (
            <div className="stack" style={{ gap: 10, textAlign: 'center', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>
                {quizScore} von {quizQuestions.length} richtig!
              </h2>
              <p className="muted" style={{ margin: 0, fontSize: '0.86rem' }}>
                Richtig beantwortete Wörter zählen für die 3×-Regel.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button type="button" className="btn-secondary" onClick={startQuiz}>
                  <RotateCcw size={15} /> Nochmal
                </button>
                <button type="button" className="btn-primary" onClick={() => setQuizActive(false)}>
                  Zur Liste
                </button>
              </div>
            </div>
          ) : currentQuizQ ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="eyebrow">
                  Vokabel-Quiz · {quizIdx + 1} / {quizQuestions.length}
                </span>
                {(!currentQuizQ.written || quizPicked) && <SpeakButton text={currentQuizQ.ruby} speed={ttsSpeed} compact />}
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, textAlign: 'center', padding: '8px 0' }}>
                {currentQuizQ.written ? currentQuizQ.de : <RubyText text={currentQuizQ.ruby} interactive={false} />}
              </div>
              {currentQuizQ.written ? (
                <WrittenVocabAnswer
                  key={currentQuizQ.key}
                  vocabKey={currentQuizQ.key}
                  de={currentQuizQ.de}
                  romajiEnabled={romajiEnabled}
                  onAnswer={(ok) => handleQuizPick(ok ? currentQuizQ.de : 'x')}
                />
              ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
                {currentQuizQ.choices.map((c) => {
                  const isPicked = quizPicked === c;
                  const isRight = c === currentQuizQ.de;
                  return (
                    <button
                      key={c}
                      type="button"
                      className="btn-secondary"
                      style={{
                        padding: '10px 12px',
                        textAlign: 'left',
                        borderColor: quizPicked
                          ? isRight
                            ? 'var(--matcha, #16a34a)'
                            : isPicked
                              ? 'var(--accent, #dc2626)'
                              : undefined
                          : undefined,
                        background: quizPicked
                          ? isRight
                            ? 'var(--matcha-soft, rgba(22,163,74,0.14))'
                            : isPicked
                              ? 'var(--accent-soft)'
                              : undefined
                          : undefined,
                      }}
                      onClick={() => handleQuizPick(c)}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
              )}
              {quizPicked && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, color: quizPicked === currentQuizQ.de ? 'var(--matcha, #16a34a)' : 'var(--accent)' }}>
                    {quizPicked === currentQuizQ.de ? '✓ Richtig! ' : currentQuizQ.written ? '✗ Richtig: ' : `✗ Richtig: ${currentQuizQ.de}`}
                    {currentQuizQ.written && <RubyText text={currentQuizQ.ruby} interactive={false} />}
                  </span>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      setQuizPicked(null);
                      setQuizIdx((i) => i + 1);
                    }}
                  >
                    Weiter
                  </button>
                </div>
              )}
            </>
          ) : null}
        </section>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="search"
          className="search-input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Suche nach Wort oder Bedeutung …"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setVisibleCount(60); }}
          aria-label="Vokabeln durchsuchen"
        />
        <div className="segmented" role="group" aria-label="Level filtern">
          {(['all', 'N5', 'N4', 'Extra'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={levelFilter === lvl ? 'active' : ''}
              onClick={() => { setLevelFilter(lvl); setVisibleCount(60); }}
            >
              {lvl === 'all' ? 'Alle' : levelLabel(lvl)}
            </button>
          ))}
        </div>
      </div>

      <div className="segmented" style={{ width: '100%' }}>
        {(
          [
            { id: 'all', label: `Alle (${rows.length})` },
            { id: 'known', label: `Bekannt (${counts.known})` },
            { id: 'learning', label: `Lernen (${counts.learning})` },
            { id: 'new', label: `Neu (${counts.new})` },
          ] as { id: StatusFilter; label: string }[]
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            style={{ flex: 1, fontSize: '0.78rem', padding: '7px 8px' }}
            className={filter === opt.id ? 'active' : ''}
            onClick={() => { setFilter(opt.id); setVisibleCount(60); }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grammar-list">
        {visibleRows.map((row) => (
          <div key={row.key} className="grammar-row" style={{ cursor: 'default' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className={`badge ${row.level === 'N4' ? 'badge-n4' : row.level === 'Extra' ? 'badge-type' : 'badge-n5'}`}>{levelLabel(row.level)}</span>
                <span className="grammar-pattern">
                  <RubyText text={row.ruby} interactive={false} />
                </span>
              </div>
              <span className="muted" style={{ fontSize: '0.84rem' }}>
                {row.de}
                {row.status === 'learning' && ` · ${row.progress.exposures}/3 ohne Hilfe`}
                {row.progress.lookups > 0 && row.status !== 'known' && ` · ${row.progress.lookups}× nachgeschaut`}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <SpeakButton text={row.ruby} speed={ttsSpeed} compact />
              <button
                type="button"
                className="pill-toggle"
                aria-pressed={row.status === 'known'}
                onClick={() => onToggleKnown(row.key, row.status !== 'known')}
              >
                <CheckCircle2 size={14} /> {row.status === 'known' ? 'Bekannt' : 'Kann ich'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {remaining > 0 && (
        <button
          type="button"
          className="btn-secondary"
          style={{ alignSelf: 'center', minWidth: 220 }}
          onClick={() => setVisibleCount((c) => c + 60)}
        >
          Weitere {Math.min(60, remaining)} anzeigen (noch {remaining})
        </button>
      )}

      <KanaCheatSheetModal open={kanaOpen} onClose={() => setKanaOpen(false)} ttsSpeed={ttsSpeed} />
    </div>
  );
}
