import { GrammarPoint } from '../types/grammar';
import { ModalDialog } from './ModalDialog';
import { RubyText } from './RubyText';

interface GrammarDetailDialogProps {
  grammar: GrammarPoint | null;
  showFurigana: boolean;
  onClose: () => void;
  onPracticeTopic: (grammarId: string) => void;
}

export function GrammarDetailDialog({
  grammar,
  showFurigana,
  onClose,
  onPracticeTopic,
}: GrammarDetailDialogProps) {
  return (
    <ModalDialog open={!!grammar} onClose={onClose} title={grammar ? grammar.pattern : ''}>
      {grammar && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className={`badge ${grammar.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{grammar.level}</span>
            <strong>{grammar.titleDe}</strong>
          </div>
          <p className="muted" style={{ color: 'var(--ink)' }}>{grammar.summaryDe}</p>
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Bildung</div>
            <div className="formation-box">
              <RubyText text={grammar.formation} showFurigana={showFurigana} />
            </div>
          </div>
          <div className="stack" style={{ gap: 10 }}>
            <div className="eyebrow">Beispiele</div>
            {grammar.examples.map((ex, i) => (
              <div key={i} className="example-item">
                <div style={{ fontSize: '1.08rem' }}>
                  <RubyText text={ex.jp} showFurigana={showFurigana} />
                </div>
                <div className="muted" style={{ fontSize: '0.86rem' }}>{ex.de}</div>
              </div>
            ))}
          </div>
          <div className="formation-box" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.86rem' }}>
            <strong>Merke:</strong> {grammar.tipDe}
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              onClose();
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
