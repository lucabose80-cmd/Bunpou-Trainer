import { useState } from 'react';
import { JlptLevel, ReadingPassageProgress, UnknownKanjiMode } from '../types/grammar';
import { ConjugationDrillView } from './ConjugationDrillView';
import { ReadingTrainerView } from './ReadingTrainerView';

interface PracticeHubViewProps {
  defaultLevel: 'all' | JlptLevel;
  knownKanji: Set<string>;
  furiganaEnabled: boolean;
  unknownKanjiMode: UnknownKanjiMode;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (correct: boolean) => void;
  onCompletePassage: (passageId: string, score: number, total: number) => void;
}

export function PracticeHubView({
  defaultLevel,
  knownKanji,
  furiganaEnabled,
  unknownKanjiMode,
  readingProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompletePassage,
}: PracticeHubViewProps) {
  const [subTab, setSubTab] = useState<'reading' | 'conjugation'>('reading');

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <span className="eyebrow">Lesen &amp; Formen trainieren</span>
          <h1 style={{ margin: '2px 0 0', fontSize: '1.45rem' }}>Üben</h1>
        </div>
        <div className="segmented" role="tablist" aria-label="Übungsbereich wählen">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'reading'}
            className={subTab === 'reading' ? 'active' : ''}
            onClick={() => setSubTab('reading')}
          >
            Lesetexte (12)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'conjugation'}
            className={subTab === 'conjugation' ? 'active' : ''}
            onClick={() => setSubTab('conjugation')}
          >
            Konjugation
          </button>
        </div>
      </div>

      {subTab === 'reading' ? (
        <ReadingTrainerView
          defaultLevel={defaultLevel}
          knownKanji={knownKanji}
          furiganaEnabled={furiganaEnabled}
          unknownKanjiMode={unknownKanjiMode}
          readingProgress={readingProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onCompletePassage={onCompletePassage}
        />
      ) : (
        <ConjugationDrillView
          defaultLevel={defaultLevel}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
        />
      )}
    </div>
  );
}
