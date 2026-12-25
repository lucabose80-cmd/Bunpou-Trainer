import { GRAMMAR_CATEGORIES, GRAMMAR_POINTS } from '../data';
import { GrammarCategoryId, JlptLevel, UserState } from '../types/grammar';
import { getDueCount, isGrammarWeak } from '../utils/sessionEngine';
import { Flame, Play, Sparkles, Target } from 'lucide-react';

interface HomeViewProps {
  state: UserState;
  onChangeLevel: (level: 'all' | JlptLevel) => void;
  onStartDaily: () => void;
  onStartQuick5: () => void;
  onStartWeak: () => void;
  onStartEndless: () => void;
  onStartCategory: (categoryId: GrammarCategoryId) => void;
}

export function HomeView({
  state,
  onChangeLevel,
  onStartDaily,
  onStartQuick5,
  onStartWeak,
  onStartEndless,
  onStartCategory,
}: HomeViewProps) {
  const { levelFilter, dailyGoal } = state.settings;
  const dueCount = getDueCount(state.progress, levelFilter);
  const weakCount = GRAMMAR_POINTS.filter(
    (gp) =>
      (levelFilter === 'all' || gp.level === levelFilter) &&
      state.progress[gp.id] &&
      isGrammarWeak(state.progress[gp.id]),
  ).length;
  const masteredCount = GRAMMAR_POINTS.filter(
    (gp) => (state.progress[gp.id]?.mastery ?? 0) >= 4,
  ).length;
  const goalPct = Math.min(100, Math.round((state.todayStats.answered / Math.max(1, dailyGoal)) * 100));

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
              {masteredCount}/{GRAMMAR_POINTS.length}
            </div>
            <div className="stat-label">Gemeistert</div>
          </div>
        </div>

        <div className="progress-track" aria-label={`Tagesziel ${goalPct}% erreicht`}>
          <div className="progress-fill" style={{ width: `${goalPct}%` }} />
        </div>

        <button type="button" className="btn-primary" onClick={onStartDaily}>
          <Play size={18} />
          Tages-Session starten {dueCount > 0 ? `(${dueCount} fällig)` : '(8 Aufgaben)'}
        </button>
      </section>

      <section className="quick-actions">
        <button type="button" className="quick-card" onClick={onStartEndless}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={16} color="var(--matcha)" /> Endlos-Generator
          </strong>
          <span>Immer neue Sätze (offline)</span>
        </button>
        <button type="button" className="quick-card" onClick={onStartWeak}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Target size={16} color="var(--accent)" /> Schwächen-Drill
          </strong>
          <span>{weakCount > 0 ? `${weakCount} Themen wiederholen` : 'Neue & fällige mischen'}</span>
        </button>
      </section>

      <button type="button" className="btn-secondary" onClick={onStartQuick5}>
        <Sparkles size={16} /> 5-Aufgaben-Quicky für zwischendurch
      </button>

      <section className="stack" style={{ gap: 10 }}>
        <h2>Nach Thema üben</h2>
        <div className="cat-grid">
          {GRAMMAR_CATEGORIES.map((cat) => (
            <button key={cat.id} type="button" className="cat-card" onClick={() => onStartCategory(cat.id)}>
              <span className="cat-jp">{cat.labelJp}</span>
              <strong>{cat.labelDe}</strong>
              <span className="muted" style={{ fontSize: '0.78rem' }}>{cat.descriptionDe}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
