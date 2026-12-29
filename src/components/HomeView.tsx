import { useMemo } from 'react';
import { GRAMMAR_CATEGORIES, GRAMMAR_POINTS } from '../data';
import { GrammarCategoryId, JlptLevel, UserState } from '../types/grammar';
import { examReadiness } from '../utils/examReadiness';
import { getDueCount, getWeakCount } from '../utils/sessionEngine';
import { getTodayKey } from '../utils/storage';
import { CheckCircle2, ChevronRight, Flame, Play, Sparkles, Target, Zap } from 'lucide-react';
import { ReadinessBar } from './ExamReadinessCard';
import { RubyText } from './RubyText';
import { WeeklySummaryStrip } from './WeeklySummaryStrip';

interface HomeViewProps {
  state: UserState;
  knownKanji: Set<string>;
  onOpenExam: () => void;
  onChangeLevel: (level: 'all' | JlptLevel) => void;
  onStartDaily: () => void;
  onStartQuick5: () => void;
  onStartWeak: () => void;
  onStartEndless: () => void;
  onStartLevelCheck: (level: JlptLevel) => void;
  onStartCategory: (categoryId: GrammarCategoryId) => void;
}

export function HomeView({
  state,
  knownKanji,
  onOpenExam,
  onChangeLevel,
  onStartDaily,
  onStartQuick5,
  onStartWeak,
  onStartEndless,
  onStartLevelCheck,
  onStartCategory,
}: HomeViewProps) {
  const { levelFilter, dailyGoal } = state.settings;
  const dueCount = getDueCount(state.progress, levelFilter);
  const weakCount = getWeakCount(state.progress, levelFilter);
  const levelGrammar = GRAMMAR_POINTS.filter((gp) => levelFilter === 'all' || gp.level === levelFilter);
  const masteredCount = levelGrammar.filter(
    (gp) => (state.progress[gp.id]?.mastery ?? 0) >= 4,
  ).length;
  const goalPct = Math.min(100, Math.round((state.todayStats.answered / Math.max(1, dailyGoal)) * 100));
  const checkLevel: JlptLevel = levelFilter === 'N4' ? 'N4' : 'N5';
  const checkPassed = (state.passedChecks ?? []).includes(checkLevel);

  const { vocabKnowledge, progress: grammarProgress, readingProgress } = state;
  const readiness = useMemo(
    () =>
      (['N5', 'N4'] as const).map((level) => ({
        level,
        percent: examReadiness(level, { knownKanji, vocabKnowledge, grammarProgress, readingProgress: readingProgress ?? {} }).percent,
      })),
    [knownKanji, vocabKnowledge, grammarProgress, readingProgress],
  );

  return (
    <div className="stack">
      <section className="card hero-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="eyebrow">JLPT N5 &amp; N4 · Aktiv schreiben</span>
          <div className="segmented" role="group" aria-label="JLPT-Level filtern">
            {(['all', 'N5', 'N4'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={levelFilter === lvl ? 'active' : ''}
                onClick={() => onChangeLevel(lvl)}
              >
                {lvl === 'all' ? 'Alle' : lvl}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h1>Grammatik aktiv üben, statt nur tippen</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            5 wechselnde Übungstypen + Offline-Satz-Generator für immer neue Sätze.
          </p>
        </div>

        <div className="stats-row">
          <div className="stat-tile">
            <div className="stat-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Flame size={18} color="var(--accent)" />
              {state.streakDays}
            </div>
            <div className="stat-label">Streak (Tage)</div>
          </div>
          <div className="stat-tile">
            <div className="stat-value">
              {state.todayStats.answered}/{dailyGoal}
            </div>
            <div className="stat-label">Heute geübt</div>
          </div>
          <div className="stat-tile">
            <div className="stat-value">
              {masteredCount}/{levelGrammar.length}
            </div>
            <div className="stat-label">Gemeistert{levelFilter === 'all' ? '' : ` (${levelFilter})`}</div>
          </div>
        </div>

        <div className="progress-track" aria-label={`Tagesziel ${goalPct}% erreicht`}>
          <div className={state.todayStats.answered >= dailyGoal ? 'progress-fill done' : 'progress-fill'} style={{ width: `${goalPct}%` }} />
        </div>

        <button type="button" className="btn-primary" onClick={onStartDaily}>
          <Play size={18} />
          Tages-Session starten {dueCount > 0 ? `(${dueCount} fällig)` : `(${dailyGoal} Aufgaben)`}
        </button>
      </section>

      <section className="card stack" style={{ gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Bereit für den JLPT</h2>
        {readiness.map(({ level, percent }) => (
          <div key={level} className="readiness-row">
            <span className={`badge ${level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{level}</span>
            <ReadinessBar label={`Bereit für ${level}`} percent={percent} />
            <strong>{percent} %</strong>
          </div>
        ))}
        <button type="button" className="btn-ghost readiness-link" onClick={onOpenExam}>
          Was noch fehlt und Prüfungen <ChevronRight size={16} />
        </button>
      </section>

      <section className="quick-actions">
        <button type="button" className="quick-card" onClick={onStartQuick5}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Zap size={16} color="var(--accent)" /> 5er-Sprint
          </strong>
          <span>Kurze Runde für zwischendurch</span>
        </button>
        <button type="button" className="quick-card" onClick={onStartWeak}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Target size={16} color="var(--accent)" /> Schwächen üben
          </strong>
          <span>{weakCount > 0 ? `${weakCount} Themen wiederholen` : 'Neue & fällige mischen'}</span>
        </button>
        <button type="button" className="quick-card" onClick={onStartEndless}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={16} color="var(--matcha)" /> Endlos-Sätze
          </strong>
          <span>Immer neue Sätze (offline)</span>
        </button>
        <button type="button" className="quick-card" onClick={() => onStartLevelCheck(checkLevel)}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={16} color="var(--matcha)" /> {checkLevel}-Test {checkPassed ? '✓' : ''}
          </strong>
          <span>15 gemischte Prüfungsfragen</span>
        </button>
      </section>

      <WeeklySummaryStrip
        history={state.history ?? {}}
        todayKey={getTodayKey()}
        dailyGoal={dailyGoal}
      />

      <section className="stack" style={{ gap: 10 }}>
        <h2>Nach Thema üben</h2>
        <div className="cat-grid">
          {GRAMMAR_CATEGORIES.map((cat) => (
            <button key={cat.id} type="button" className="cat-card" onClick={() => onStartCategory(cat.id)}>
              <span className="cat-jp"><RubyText text={cat.labelJp} showFurigana={state.settings.furiganaEnabled} interactive={false} /></span>
              <strong>{cat.labelDe}</strong>
              <span className="muted" style={{ fontSize: '0.78rem' }}><RubyText text={cat.descriptionDe} className="jp-prose" showFurigana={state.settings.furiganaEnabled} interactive={false} /></span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
