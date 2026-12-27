import { useEffect } from 'react';
import { GrammarPoint, TtsSpeed } from '../types/grammar';
import { stopSpeaking } from '../utils/tts';
import { ModalDialog } from './ModalDialog';
import { RubyText } from './RubyText';
import { SpeakButton } from './SpeakButton';

interface GrammarDetailDialogProps {
  grammar: GrammarPoint | null;
  showFurigana: boolean;
  ttsSpeed: TtsSpeed;
  onClose: () => void;
  onPracticeTopic: (grammarId: string) => void;
}

export function GrammarDetailDialog({
  grammar,
  showFurigana,
  ttsSpeed,
  onClose,
  onPracticeTopic,
}: GrammarDetailDialogProps) {
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handleClose = () => {
    stopSpeaking();
    onClose();
  };

  return (
    <ModalDialog open={!!grammar} onClose={handleClose} title={grammar ? <RubyText text={grammar.pattern} className="jp-pattern" showFurigana={showFurigana} interactive={false} /> : ''}>
      {grammar && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className={`badge ${grammar.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{grammar.level}</span>
            <strong>{grammar.titleDe}</strong>
          </div>
          <p className="muted" style={{ color: 'var(--ink)' }}><RubyText text={grammar.summaryDe} className="jp-prose" showFurigana={showFurigana} /></p>
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Bildung</div>
            <div className="formation-box">
              <RubyText text={grammar.formation} showFurigana={showFurigana} />
            </div>
          </div>
          <div className="stack" style={{ gap: 10 }}>
            <div className="eyebrow">Beispiele</div>
            {grammar.examples.map((ex, i) => (
              <div
                key={i}
                className="example-item"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '1.08rem' }}>
                    <RubyText text={ex.jp} showFurigana={showFurigana} />
                  </div>
                  <div className="muted" style={{ fontSize: '0.86rem' }}>{ex.de}</div>
                </div>
                <SpeakButton text={ex.jp} speed={ttsSpeed} compact />
              </div>
            ))}
          </div>
          <div className="formation-box" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.86rem' }}>
            <strong>Merke:</strong> <RubyText text={grammar.tipDe} className="jp-prose" showFurigana={showFurigana} />
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              handleClose();
              onPracticeTopic(grammar.id);
            }}
          >
            Dieses Thema üben
          </button>
        </>
      )}
    </ModalDialog>
  );
}
