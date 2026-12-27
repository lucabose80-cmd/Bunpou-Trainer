import { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  ADJ_FORM_LABELS,
  CONJUGATION_ADJS,
  CONJUGATION_VERBS,
  VERB_FORM_LABELS,
} from '../data/conjugationBank';
import { GrammarProgress, JlptLevel } from '../types/grammar';
import { getRecommendedJlptLevel } from '../utils/comprehensibleInput';
import { triggerHaptic } from '../utils/haptics';
import { conjugateAdj, conjugateVerb } from '../utils/japaneseConjugator';
import { SpeakButton } from './SpeakButton';

interface ConjugationDrillViewProps {
  defaultLevel: 'all' | JlptLevel;
  grammarProgress: Record<string, GrammarProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (correct: boolean) => void;
  onVocabUnassisted: (keys: string[]) => void;
  onVocabLookup: (key: string) => void;
}

interface DrillQuestion {
  baseDict: string;
  baseKana: string;
  meaningDe: string;
  kindLabel: string;
  targetLabel: string;
  answerDict: string;
  answerKana: string;
  choices: { dict: string; kana: string }[];
  level: JlptLevel;
}

function buildQuestion(level: 'all' | JlptLevel, seed: number): DrillQuestion {
  const useVerb = seed % 3 !== 2;
  if (useVerb) {
    const verbs = level === 'all' ? CONJUGATION_VERBS : CONJUGATION_VERBS.filter((v) => v.level === level);
    const forms = level === 'N5' ? VERB_FORM_LABELS.filter((f) => f.level === 'N5') : VERB_FORM_LABELS;
    const v = verbs[seed % verbs.length] ?? CONJUGATION_VERBS[0];
    const f = forms[(seed * 7 + 3) % forms.length] ?? VERB_FORM_LABELS[0];
    const correct = conjugateVerb(v, f.form);
    const distractors = forms
      .filter((other) => other.form !== f.form)
      .map((other) => conjugateVerb(v, other.form))
      .filter((c) => c.dict !== correct.dict)
      .slice(0, 3);
    const options = [correct, ...distractors].sort((a, b) => a.kana.localeCompare(b.kana));
    return {
      baseDict: v.dict,
      baseKana: v.kana,
      meaningDe: v.meaningDe,
      kindLabel: v.verbClass === 'ichidan' ? 'ru-Verb' : v.verbClass === 'godan' ? 'u-Verb' : 'unregelmäßig',
      targetLabel: f.labelDe,
      answerDict: correct.dict,
      answerKana: correct.kana,
      choices: options.map((o) => ({ dict: o.dict, kana: o.kana })),
      level: v.level,
    };
  }

  const adjs = level === 'all' ? CONJUGATION_ADJS : CONJUGATION_ADJS.filter((a) => a.level === level);
  const forms = level === 'N5' ? ADJ_FORM_LABELS.filter((f) => f.level === 'N5') : ADJ_FORM_LABELS;
  const a = adjs[seed % adjs.length] ?? CONJUGATION_ADJS[0];
  const f = forms[(seed * 5 + 1) % forms.length] ?? ADJ_FORM_LABELS[0];
  const correct = conjugateAdj(a, f.form);
  const distractors = forms
    .filter((other) => other.form !== f.form)
    .map((other) => conjugateAdj(a, other.form))
    .filter((c) => c.dict !== correct.dict)
    .slice(0, 3);
  const options = [correct, ...distractors].sort((x, y) => x.kana.localeCompare(y.kana));
  return {
    baseDict: a.dict,
    baseKana: a.kana,
    meaningDe: a.meaningDe,
    kindLabel: a.adjClass === 'i' ? 'い-Adjektiv' : 'な-Adjektiv',
    targetLabel: f.labelDe,
    answerDict: correct.dict,
    answerKana: correct.kana,
    choices: options.map((o) => ({ dict: o.dict, kana: o.kana })),
    level: a.level,
  };
}

export function ConjugationDrillView({
  defaultLevel,
  grammarProgress,
  hapticsEnabled,
  onRecordAnswer,
  onVocabUnassisted,
  onVocabLookup,
}: ConjugationDrillViewProps) {
  const [level, setLevel] = useState<'all' | JlptLevel>(defaultLevel);
  const [seed, setSeed] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);

  const recommendedLevel = useMemo(
    () => getRecommendedJlptLevel(grammarProgress),
    [grammarProgress],
  );
  const effectiveLevel: 'all' | JlptLevel =
    level === 'all' && recommendedLevel === 'N5' ? 'N5' : level;

  const q = useMemo(() => buildQuestion(effectiveLevel, seed), [effectiveLevel, seed]);
  const isCorrect = picked === q.answerDict;

  const handlePick = (dict: string) => {
    if (picked) return;
    const ok = dict === q.answerDict;
    setPicked(dict);
    setStreak((s) => (ok ? s + 1 : 0));
    triggerHaptic(ok ? 'success' : 'error', hapticsEnabled);
    onRecordAnswer(ok);
    if (ok) {
      onVocabUnassisted([q.baseDict]);
    } else {
      onVocabLookup(q.baseDict);
    }
  };

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span className="muted" style={{ fontSize: '0.82rem' }}>
          Kurzes Training für Verb- &amp; Adjektiv-Formen · Serie: {streak}
        </span>
        <div className="segmented" role="group" aria-label="Level filtern">
          {(['all', 'N5', 'N4'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={level === lvl ? 'active' : ''}
              onClick={() => {
                setLevel(lvl);
                setPicked(null);
                setSeed((s) => s + 1);
              }}
            >
              {lvl === 'all' ? 'Alle' : lvl}
            </button>
          ))}
        </div>
      </div>

      <article className="card stack" style={{ gap: 14 }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className={`badge ${q.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{q.level}</span>
          <span className="badge badge-type">{q.kindLabel}</span>
          {level === 'all' && recommendedLevel === 'N5' && (
            <span
              className="badge"
              style={{ background: 'rgba(22, 163, 74, 0.14)', color: '#15803d' }}
            >
              Passt gut · N5
            </span>
          )}
        </div>

        <div
          style={{
            padding: '16px',
            borderRadius: 12,
            background: 'var(--surface-2, rgba(128,128,128,0.08))',
            display: 'grid',
            gap: 4,
          }}
        >
          <span className="muted" style={{ fontSize: '0.8rem' }}>
            Bilde die <strong>{q.targetLabel}</strong> von:
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '1.65rem' }}>{q.baseDict}</strong>
            <span className="muted" style={{ fontSize: '0.95rem' }}>
              ({q.baseKana} · {q.meaningDe})
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
          {q.choices.map((c) => {
            const isPicked = picked === c.dict;
            const isRight = c.dict === q.answerDict;
            return (
              <button
                key={c.dict}
                type="button"
                className="btn-secondary"
                style={{
                  padding: '12px 14px',
                  display: 'grid',
                  gap: 2,
                  textAlign: 'left',
                  borderColor: picked
                    ? isRight
                      ? 'var(--matcha, #16a34a)'
                      : isPicked
                        ? 'var(--accent, #dc2626)'
                        : undefined
                    : undefined,
                  background: picked
                    ? isRight
                      ? 'var(--matcha-soft, rgba(22,163,74,0.14))'
                      : isPicked
                        ? 'rgba(220,38,38,0.12)'
                        : undefined
                    : undefined,
                }}
                onClick={() => handlePick(c.dict)}
              >
                <strong style={{ fontSize: '1.05rem' }}>{c.dict}</strong>
                <span className="muted" style={{ fontSize: '0.78rem' }}>{c.kana}</span>
              </button>
            );
          })}
        </div>

        {picked && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 700, color: isCorrect ? 'var(--matcha, #16a34a)' : 'var(--accent)' }}>
                {isCorrect ? '✓ Richtig!' : `✗ Richtig: ${q.answerDict} (${q.answerKana})`}
              </span>
              <SpeakButton text={q.answerKana} speed="normal" label="Anhören" compact />
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setPicked(null);
                setSeed((s) => s + 1);
              }}
            >
              Nächste Form <ChevronRight size={16} />
            </button>
          </div>
        )}
      </article>
    </div>
  );
}
