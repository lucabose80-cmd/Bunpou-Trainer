import { JapaneseText } from './JapaneseText';

interface RubyTextProps {
  text: string;
  showFurigana: boolean;
  className?: string;
  interactive?: boolean;
}

export function RubyText({ text, showFurigana, className, interactive = true }: RubyTextProps) {
  return (
    <JapaneseText
      text={text}
      showFurigana={showFurigana}
      className={className}
      interactive={interactive}
    />
  );
}
