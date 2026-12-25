import { JapaneseText } from './JapaneseText';

interface RubyTextProps {
  text: string;
  showFurigana: boolean;
  className?: string;
}

export function RubyText({ text, showFurigana, className }: RubyTextProps) {
  return <JapaneseText text={text} showFurigana={showFurigana} className={className} />;
}
