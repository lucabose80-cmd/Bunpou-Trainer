import { useState } from 'react';
import { Eye } from 'lucide-react';
import type { GrammarExample } from '../types/grammar';
import { RubyText } from './RubyText';
import { SpeakButton } from './SpeakButton';

interface ShadowingCardProps {
  sentences: GrammarExample[];
  /** `wentWell` is the learner's own judgement. */
  onSentenceDone: (wentWell: boolean) => void;
  onComplete: () => void;
}

/** Hearing a sentence and speaking along with it. Change `key` for a new round. */
export function ShadowingCard({ sentences, onSentenceDone, onComplete }: ShadowingCardProps) {
  const [queue, setQueue] = useState(sentences);
  const [index, setIndex] = useState(0);
  const [showText, setShowText] = useState(false);
  const sentence = queue[index];
  if (!sentence) return null;
  const isRepeat = index >= sentences.length;

  const next = (wentWell: boolean) => {
    onSentenceDone(wentWell);
    const again = !wentWell && !isRepeat;
    if (again) setQueue((prev) => [...prev, sentence]);
    setShowText(false);
    setIndex((i) => i + 1);
    if (index + 1 >= queue.length + (again ? 1 : 0)) onComplete();
  };

  return (
    <div className="stack" style={{ gap: 14 }}>
      <span className="eyebrow">
        Satz {index + 1} / {queue.length}
        {isRepeat && ' · noch einmal'}
      </span>
      <ol className="muted" style={{ margin: 0, paddingLeft: 20, fontSize: '0.88rem', display: 'grid', gap: 2 }}>
        <li>Hör dir den Satz an, ohne den Text zu lesen.</li>
        <li>Spiel ihn noch einmal ab und sprich laut mit, möglichst im selben Rhythmus.</li>
        <li>Zeig den Text und sprich ihn ein letztes Mal mit.</li>
      </ol>
      <div key={index} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <SpeakButton text={sentence.jp} speed="normal" label="Anhören" />
        <SpeakButton text={sentence.jp} speed="slow" label="Langsam" />
      </div>
      {showText ? (
        <>
          <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-2)' }}>
            <div style={{ fontSize: '1.2rem', lineHeight: 2 }}>
              <RubyText text={sentence.jp} />
            </div>
            <div className="muted">{sentence.de}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => next(false)}>
              {isRepeat ? 'Noch schwer' : 'Noch schwer, später noch mal'}
            </button>
            <button type="button" className="btn-primary" style={{ flex: 1 }} onClick={() => next(true)}>
              Ging gut
            </button>
          </div>
        </>
      ) : (
        <button type="button" className="btn-primary" onClick={() => setShowText(true)}>
          <Eye size={16} /> Text zeigen
        </button>
      )}
    </div>
  );
}
