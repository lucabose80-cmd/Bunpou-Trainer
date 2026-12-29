import { useState } from 'react';
import {
  GrammarProgress,
  JlptLevel,
  ReadingPassageProgress,
  UnknownKanjiMode,
  VocabProgress,
} from '../types/grammar';
import { ConjugationDrillView } from './ConjugationDrillView';
import { ExamView } from './ExamView';
import { ListeningTrainerView } from './ListeningTrainerView';
import { ReadingTrainerView } from './ReadingTrainerView';

export type PracticeTab = 'listening' | 'reading' | 'conjugation' | 'exam';

interface PracticeHubViewProps {
  initialTab: PracticeTab;
  defaultLevel: 'all' | JlptLevel;
  knownKanji: Set<string>;
  furiganaEnabled: boolean;
  unknownKanjiMode: UnknownKanjiMode;
  readingProgress: Record<string, ReadingPassageProgress>;
  vocabKnowledge: Record<string, VocabProgress>;
  grammarProgress: Record<string, GrammarProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (correct: boolean) => void;
  onCompletePassage: (passageId: string, score: number, total: number) => void;
  onCompleteListening: (key: string, correct: boolean) => void;
  onVocabUnassisted: (keys: string[]) => void;
  onVocabLookup: (key: string) => void;
}

export function PracticeHubView({
  initialTab,
  defaultLevel,
  knownKanji,
  furiganaEnabled,
  unknownKanjiMode,
  readingProgress,
  vocabKnowledge,
  grammarProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompletePassage,
  onCompleteListening,
  onVocabUnassisted,
  onVocabLookup,
}: PracticeHubViewProps) {
  const [subTab, setSubTab] = useState<PracticeTab>(initialTab);

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <span className="eyebrow">Hören, Lesen, Formen &amp; Prüfung</span>
          <h1 style={{ margin: '2px 0 0', fontSize: '1.45rem' }}>Üben</h1>
        </div>
        <div className="segmented" role="tablist" aria-label="Übungsbereich wählen">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'listening'}
            className={subTab === 'listening' ? 'active' : ''}
            onClick={() => setSubTab('listening')}
          >
            Hören
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'reading'}
            className={subTab === 'reading' ? 'active' : ''}
            onClick={() => setSubTab('reading')}
          >
            Lesen
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'conjugation'}
            className={subTab === 'conjugation' ? 'active' : ''}
            onClick={() => setSubTab('conjugation')}
          >
            Formen
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'exam'}
            className={subTab === 'exam' ? 'active' : ''}
            onClick={() => setSubTab('exam')}
          >
            JLPT
          </button>
        </div>
      </div>

      {subTab === 'listening' ? (
        <ListeningTrainerView
          defaultLevel={defaultLevel}
          showFurigana={furiganaEnabled}
          readingProgress={readingProgress}
          vocabKnowledge={vocabKnowledge}
          grammarProgress={grammarProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onCompleteListening={onCompleteListening}
          onVocabUnassisted={onVocabUnassisted}
        />
      ) : subTab === 'reading' ? (
        <ReadingTrainerView
          defaultLevel={defaultLevel}
          knownKanji={knownKanji}
          furiganaEnabled={furiganaEnabled}
          unknownKanjiMode={unknownKanjiMode}
          readingProgress={readingProgress}
          vocabKnowledge={vocabKnowledge}
          grammarProgress={grammarProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onCompletePassage={onCompletePassage}
          onVocabUnassisted={onVocabUnassisted}
        />
      ) : subTab === 'exam' ? (
        <ExamView
          defaultLevel={defaultLevel}
          showFurigana={furiganaEnabled}
          readingProgress={readingProgress}
          knownKanji={knownKanji}
          vocabKnowledge={vocabKnowledge}
          grammarProgress={grammarProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onComplete={onCompletePassage}
        />
      ) : (
        <ConjugationDrillView
          defaultLevel={defaultLevel}
          grammarProgress={grammarProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onVocabUnassisted={onVocabUnassisted}
          onVocabLookup={onVocabLookup}
        />
      )}
    </div>
  );
}
