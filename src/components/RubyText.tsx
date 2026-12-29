import { JapaneseText } from './JapaneseText';

interface RubyTextProps {
  text: string;
  className?: string;
  interactive?: boolean;
}

export function RubyText({ text, className, interactive = true }: RubyTextProps) {
  return (
    <JapaneseText
      text={text}
      className={className}
      interactive={interactive}
    />
  );
}
