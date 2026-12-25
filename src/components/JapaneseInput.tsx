import { KeyboardEvent, useRef, useState } from 'react';
import { convertRomajiToHiragana } from '../utils/romajiToKana';

interface JapaneseInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  romajiEnabled: boolean;
  placeholder?: string;
  disabled?: boolean;
  submitLabel?: string;
}

export function JapaneseInput({
  id,
  label,
  value,
  onChange,
  onSubmit,
  romajiEnabled,
  placeholder = 'Tippe Romaji oder Japanisch …',
  disabled = false,
  submitLabel = 'Prüfen',
}: JapaneseInputProps) {
  const [isComposing, setIsComposing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (raw: string) => {
    if (!romajiEnabled || isComposing) {
      onChange(raw);
      return;
    }
    onChange(convertRomajiToHiragana(raw, false));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      // IME-safe enter check (including Safari keyCode 229 fallback)
      if (event.nativeEvent.isComposing || event.keyCode === 229 || isComposing) {
        return;
      }
      if (!disabled) onSubmit();
    }
  };

  return (
    <form
      className="jp-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled) onSubmit();
      }}
    >
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <div className="jp-input-row">
        <input
          ref={inputRef}
          id={id}
          type="text"
          className="jp-input"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={(e) => {
            setIsComposing(false);
            const val = e.currentTarget.value;
            onChange(romajiEnabled ? convertRomajiToHiragana(val, false) : val);
          }}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
        />
        <button type="submit" className="btn-primary" disabled={disabled || value.trim().length === 0}>
          {submitLabel}
        </button>
      </div>
      <div className="input-helper">
        {romajiEnabled
          ? 'Romaji → Hiragana ist aktiv (z. B. tabetai → たべたい, nn → ん). Kanji geht auch.'
          : 'Japanische Tastatur / direkte Eingabe aktiv.'}
      </div>
    </form>
  );
}
