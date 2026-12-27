import { useMemo, useState } from 'react';
import { GRAMMAR_CATEGORIES, GRAMMAR_POINTS } from '../data';
import { GrammarPoint, JlptLevel, UserState } from '../types/grammar';
import { stripRuby } from '../utils/rubyParser';
import { getGrammarProgress } from '../utils/sessionEngine';
import { RubyText } from './RubyText';

interface LibraryViewProps {
  state: UserState;
  showFurigana: boolean;
  onSelectGrammar: (gp: GrammarPoint) => void;
}

export function LibraryView({ state, showFurigana, onSelectGrammar }: LibraryViewProps) {
  const [level, setLevel] = useState<'all' | JlptLevel>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GRAMMAR_POINTS.filter((gp) => {
      if (level !== 'all' && gp.level !== level) return false;
      if (!q) return true;
      return (
        stripRuby(gp.pattern).toLowerCase().includes(q) ||
        gp.titleDe.toLowerCase().includes(q) ||
        gp.reading.toLowerCase().includes(q) ||
        stripRuby(gp.summaryDe).toLowerCase().includes(q)
      );
    });
  }, [level, query]);

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1>Grammatik-Übersicht</h1>
          <p className="muted">{filtered.length} von {GRAMMAR_POINTS.length} Strukturen (N5 &amp; N4)</p>
        </div>
        <div className="segmented" role="group" aria-label="Level filtern">
          {(['all', 'N5', 'N4'] as const).map((lvl) => (
            <button key={lvl} type="button" className={level === lvl ? 'active' : ''} onClick={() => setLevel(lvl)}>
              {lvl === 'all' ? 'Alle' : lvl}
            </button>
          ))}
        </div>
      </div>

      <input
        type="search"
        className="search-input"
        placeholder="Struktur, Bedeutung, Lesung …"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Grammatik durchsuchen"
      />

      {GRAMMAR_CATEGORIES.map((cat) => {
        const items = filtered.filter((gp) => gp.category === cat.id);
        if (items.length === 0) return null;
        return (
          <section key={cat.id} className="stack" style={{ gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <h2>{cat.labelDe}</h2>
              <span className="cat-jp"><RubyText text={cat.labelJp} showFurigana={showFurigana} interactive={false} /></span>
            </div>
            <div className="grammar-list">
              {items.map((gp) => {
                const prog = getGrammarProgress(state.progress, gp.id);
                return (
                  <button key={gp.id} type="button" className="grammar-row" onClick={() => onSelectGrammar(gp)}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className={`badge ${gp.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{gp.level}</span>
                        <span className="grammar-pattern"><RubyText text={gp.pattern} className="jp-pattern" showFurigana={showFurigana} interactive={false} /></span>
                      </div>
                      <span className="muted" style={{ fontSize: '0.84rem' }}>{gp.titleDe}</span>
                    </div>
                    <div className="mastery-dots" aria-label={`Beherrschung ${prog.mastery} von 5`}>
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <span
                          key={dot}
                          className={`mastery-dot ${prog.mastery >= dot ? (prog.mastery >= 4 ? 'full' : 'filled') : ''}`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
