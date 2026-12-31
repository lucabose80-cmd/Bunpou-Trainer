import { useState } from 'react';
import { isWrittenVocabCorrect } from '../utils/vocabWriting';
import { JapaneseInput } from './JapaneseInput';

interface WrittenVocabAnswerProps {
  vocabKey: string;
  de: string;
  romajiEnabled: boolean;
  /** Replaces the check against the vocabulary list, for conjugations. */
  check?: (typed: string) => boolean;
  onAnswer: (correct: boolean, typed: string) => void;
}

/** Writing a Japanese word for its German meaning. Change `key` for a new word. */
export function WrittenVocabAnswer({ vocabKey, de, romajiEnabled, check, onAnswer }: WrittenVocabAnswerProps) {
  const [value, setValue] = useState('');
  const [typed, setTyped] = useState<string | null>(null);

  const submit = (text: string) => {
    if (typed !== null) return;
    setTyped(text);
    onAnswer(check ? check(text) : isWrittenVocabCorrect(text, vocabKey, de), text);
  };

  if (typed !== null) return typed ? <div className="muted">Deine Antwort: {typed}</div> : null;
  return (
    <div className="stack" style={{ gap: 8 }}>
      <JapaneseInput
        id={`write-${vocabKey}`}
        label={`Auf Japanisch: ${de}`}
        value={value}
        onChange={setValue}
        onSubmit={() => value.trim() && submit(value)}
        romajiEnabled={romajiEnabled}
        placeholder="Auf Japanisch …"
      />
      <button type="button" className="btn-ghost" style={{ width: 'fit-content', paddingLeft: 0 }} onClick={() => submit('')}>
        Weiß ich nicht mehr
      </button>
    </div>
  );
}
