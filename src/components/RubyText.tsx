import { parseRuby, stripRuby } from '../utils/rubyParser';

interface RubyTextProps {
  text: string;
  showFurigana: boolean;
  className?: string;
}

export function RubyText({ text, showFurigana, className }: RubyTextProps) {
  if (!showFurigana) {
    return <span className={className ? `jp-text ${className}` : 'jp-text'}>{stripRuby(text)}</span>;
  }

  const segments = parseRuby(text);
  return (
    <span className={className ? `jp-text ${className}` : 'jp-text'}>
      {segments.map((seg, idx) =>
        seg.type === 'ruby' ? (
          <ruby key={idx}>
            {seg.base}
            <rp>(</rp>
            <rt>{seg.rt}</rt>
            <rp>)</rp>
          </ruby>
        ) : (
          <span key={idx}>{seg.value}</span>
        ),
      )}
    </span>
  );
}
