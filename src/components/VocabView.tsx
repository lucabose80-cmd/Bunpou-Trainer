import { CheckCircle2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { VOCAB_DICTIONARY } from '../data/vocabBank';
import { VocabProgress, TtsSpeed } from '../types/grammar';
import { getVocabProgress, isVocabKnown } from '../utils/vocabKnowledge';
import { RubyText } from './RubyText';
import { SpeakButton } from './SpeakButton';

type StatusFilter = 'all' | 'known' | 'learning' | 'new';

interface VocabViewProps {
  vocabKnowledge: Record<string, VocabProgress>;
  showFurigana: boolean;
  ttsSpeed: TtsSpeed;
  onToggleKnown: (key: string, known: boolean) => void;
  synced: boolean;
}

interface VocabRow {
  key: string;
  ruby: string;
  de: string;
  level: string;
  status: 'known' | 'learning' | 'new';
  progress: VocabProgress;
}

export function VocabView({
  vocabKnowledge,
  showFurigana,
  ttsSpeed,
  onToggleKnown,
  synced,
}: VocabViewProps) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'N5' | 'N4'>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(60);

  const rows = useMemo<VocabRow[]>(() => {
    const byKey = new Map<string, VocabRow>();

    for (const item of VOCAB_DICTIONARY) {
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
    }),
    [rows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (levelFilter !== 'all' && r.level !== levelFilter) return false;
      if (filter !== 'all' && r.status !== filter) return false;
      if (!q) return true;
      return r.key.toLowerCase().includes(q) || r.de.toLowerCase().includes(q);
    });
  }, [rows, filter, levelFilter, query]);

  const visibleRows = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visibleRows.length;

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h1>Vokabel-Status</h1>
          <p className="muted">
            {counts.known} bekannt · {counts.learning} am Lernen · {counts.new} neu
          </p>
        </div>
        {synced && <span className="sync-pill">Sync aktiv</span>}
      </div>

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
          {(['all', 'N5', 'N4'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={levelFilter === lvl ? 'active' : ''}
              onClick={() => { setLevelFilter(lvl); setVisibleCount(60); }}
            >
              {lvl === 'all' ? 'Alle' : lvl}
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
                <span className={`badge ${row.level === 'N4' ? 'badge-n4' : 'badge-n5'}`}>{row.level}</span>
                <span className="grammar-pattern">
                  <RubyText text={row.ruby} showFurigana={showFurigana} interactive={false} />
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
    </div>
  );
}
