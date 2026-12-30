import { useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight } from 'lucide-react';
import {
  ADJ_FORM_LABELS,
  CONJUGATION_ADJS,
  CONJUGATION_VERBS,
  VERB_FORM_LABELS,
} from '../data/conjugationBank';
import { FORM_LESSONS, FormId, FormLesson } from '../data/formLessons';
import { GrammarProgress, JlptLevel, TtsSpeed } from '../types/grammar';
import { getRecommendedJlptLevel } from '../utils/comprehensibleInput';
import { triggerHaptic } from '../utils/haptics';
import { AdjForm, ConjugatedSurface, conjugateAdj, conjugateVerb, VerbForm } from '../utils/japaneseConjugator';
import { annotateReading } from '../utils/rubyParser';
import { formIntroId, getLearnedForms } from '../utils/verbForms';
import { FormLessonCard } from './FormLessonCard';
import { JapaneseText } from './JapaneseText';
import { SpeakButton } from './SpeakButton';

interface ConjugationDrillViewProps {
  defaultLevel: 'all' | JlptLevel;
  grammarProgress: Record<string, GrammarProgress>;
  seenIntroIds: string[];
  onMarkIntroSeen: (introId: string) => void;
  ttsSpeed: TtsSpeed;
  hapticsEnabled: boolean;
  onRecordAnswer: (correct: boolean) => void;
  onVocabUnassisted: (keys: string[]) => void;
  onVocabLookup: (key: string) => void;
}

interface DrillQuestion {
  baseDict: string;
  baseKana: string;
  baseRuby: string;
  meaningDe: string;
  kindLabel: string;
  form: string;
  targetLabel: string;
  answerDict: string;
  answerKana: string;
  choices: { dict: string; kana: string; ruby: string }[];
  level: JlptLevel;
}

export interface DrillForms {
  verb: VerbForm[];
  adj: AdjForm[];
}

/** Lesson that has to be done before an adjective form is asked; verb forms carry the name of their lesson. */
const ADJ_FORM_LESSON: Partial<Record<AdjForm, FormId>> = { negative: 'adj', past: 'adj', adverb: 'adj', ba: 'ba' };

/** Forms of the drill whose lesson is done. */
export function getDrillForms(learnedForms: ReadonlySet<FormId>): DrillForms {
  return {
    verb: VERB_FORM_LABELS.map((f) => f.form).filter((form) => learnedForms.has(form as FormId)),
    adj: ADJ_FORM_LABELS.map((f) => f.form).filter((form) => learnedForms.has(ADJ_FORM_LESSON[form]!)),
  };
}

function mix(seed: number, salt: number): number {
  let h = Math.imul(seed + 1, 0x9e3779b1) ^ Math.imul(salt, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35);
  return (h ^ (h >>> 13)) >>> 0;
}

/** Three different wrong forms in varying selection, so the answer never stands out. */
function pickDistractors(
  correct: ConjugatedSurface,
  candidates: ConjugatedSurface[],
  seed: number,
): ConjugatedSurface[] {
  const byDict = new Map<string, ConjugatedSurface>();
  for (const c of candidates) {
    if (c.dict !== correct.dict) byDict.set(c.dict, c);
  }
  return Array.from(byDict.values())
    .map((c, i) => ({ c, order: mix(seed, i + 11) }))
    .sort((a, b) => a.order - b.order)
    .slice(0, 3)
    .map(({ c }) => c);
}

/** Only asks forms from `drillForms`; null if none of them fits the level. */
export function buildQuestion(level: 'all' | JlptLevel, seed: number, drillForms: DrillForms): DrillQuestion | null {
  const atLevel = (f: { level: JlptLevel }) => level !== 'N5' || f.level === 'N5';
  const verbForms = VERB_FORM_LABELS.filter((f) => atLevel(f) && drillForms.verb.includes(f.form));
  const adjForms = ADJ_FORM_LABELS.filter((f) => atLevel(f) && drillForms.adj.includes(f.form));
  if (verbForms.length + adjForms.length === 0) return null;
  // Two verbs, then one adjective. Each kind walks through its own list so no word is left out.
  const round = Math.floor(seed / 3);
  const step = seed % 3;
  if (adjForms.length === 0 || (step !== 2 && verbForms.length > 0)) {
    const verbs = level === 'all' ? CONJUGATION_VERBS : CONJUGATION_VERBS.filter((v) => v.level === level);
    const forms = level === 'N5' ? VERB_FORM_LABELS.filter((f) => f.level === 'N5') : VERB_FORM_LABELS;
    const v = verbs[(adjForms.length === 0 ? seed : round * 2 + step) % verbs.length];
    const f = verbForms[mix(seed, 1) % verbForms.length];
    const correct = conjugateVerb(v, f.form);
    const options = [
      correct,
      ...pickDistractors(correct, forms.map((o) => conjugateVerb(v, o.form)), seed),
    ].sort((a, b) => a.kana.localeCompare(b.kana));
    return {
      baseDict: v.dict,
      baseKana: v.kana,
      baseRuby: v.ruby,
      meaningDe: v.meaningDe,
      kindLabel: v.verbClass === 'ichidan' ? 'ru-Verb' : v.verbClass === 'godan' ? 'u-Verb' : 'unregelmäßig',
      form: f.form,
      targetLabel: f.labelDe,
      answerDict: correct.dict,
      answerKana: correct.kana,
      choices: options,
      level: v.level,
    };
  }

  const adjs = level === 'all' ? CONJUGATION_ADJS : CONJUGATION_ADJS.filter((a) => a.level === level);
  const a = adjs[(verbForms.length === 0 ? seed : round) % adjs.length];
  const f = adjForms[mix(seed, 2) % adjForms.length];
  const correct = conjugateAdj(a, f.form);
  // N5 asks only two adjective forms, so the wrong choices come from all of them.
  const options = [
    correct,
    ...pickDistractors(correct, ADJ_FORM_LABELS.map((o) => conjugateAdj(a, o.form)), seed),
  ].sort((x, y) => x.kana.localeCompare(y.kana));
  return {
    baseDict: a.dict,
    baseKana: a.kana,
    baseRuby: a.ruby,
    meaningDe: a.meaningDe,
    kindLabel: a.adjClass === 'i' ? 'い-Adjektiv' : 'な-Adjektiv',
    form: f.form,
    targetLabel: f.labelDe,
    answerDict: correct.dict,
    answerKana: correct.kana,
    choices: options,
    level: a.level,
  };
}

const word = (dict: string, kana: string) => <JapaneseText text={annotateReading(dict, kana)} interactive={false} />;

export function ConjugationDrillView({
  defaultLevel,
  grammarProgress,
  seenIntroIds,
  onMarkIntroSeen,
  ttsSpeed,
  hapticsEnabled,
  onRecordAnswer,
  onVocabUnassisted,
  onVocabLookup,
}: ConjugationDrillViewProps) {
  const [level, setLevel] = useState<'all' | JlptLevel>(defaultLevel);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 10_000));
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);

  const recommendedLevel = useMemo(
    () => getRecommendedJlptLevel(grammarProgress),
    [grammarProgress],
  );
  const effectiveLevel: 'all' | JlptLevel =
    level === 'all' && recommendedLevel === 'N5' ? 'N5' : level;

  const [openLesson, setOpenLesson] = useState<FormLesson | null>(null);
  const learnedForms = useMemo(() => getLearnedForms(seenIntroIds, grammarProgress), [seenIntroIds, grammarProgress]);
  const q = useMemo(
    () => buildQuestion(effectiveLevel, seed, getDrillForms(learnedForms)),
    [effectiveLevel, seed, learnedForms],
  );
  const isCorrect = picked === q?.answerDict;

  const handlePick = (dict: string) => {
    if (picked || !q) return;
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

  if (openLesson) {
    return (
      <div className="stack">
        <button type="button" className="btn-ghost" style={{ justifySelf: 'start' }} onClick={() => setOpenLesson(null)}>
          <ArrowLeft size={16} /> Zurück zu den Formen
        </button>
        <FormLessonCard
          key={openLesson.id}
          lesson={openLesson}
          ttsSpeed={ttsSpeed}
          doneLabel="Fertig"
          onDone={() => {
            onMarkIntroSeen(formIntroId(openLesson.id));
            setOpenLesson(null);
            setPicked(null);
            setSeed((s) => s + 1);
          }}
        />
      </div>
    );
  }

  return (
    <div className="stack">
      <section className="card stack" style={{ gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Formen lernen</h2>
        <p className="muted" style={{ margin: 0, fontSize: '0.86rem' }}>
          Abgefragt wird nur, was du hier oder in der Tages-Session schon gelernt hast.
        </p>
        <div className="form-lesson-list">
          {FORM_LESSONS.map((lesson) => (
            <button key={lesson.id} type="button" className="vocab-chip" onClick={() => setOpenLesson(lesson)}>
              {learnedForms.has(lesson.id) && <Check size={14} aria-label="Gelernt" />} {lesson.titleDe}
            </button>
          ))}
        </div>
      </section>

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

      {!q ? (
        <p className="card muted" style={{ margin: 0 }}>Lerne oben zuerst eine Form, dann kannst du sie hier üben.</p>
      ) : (
      <article className="card stack" style={{ gap: 14 }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className={`badge ${q.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{q.level}</span>
          <span className="badge badge-type">{q.kindLabel}</span>
          {level === 'all' && recommendedLevel === 'N5' && (
            <span
              className="badge badge-fit"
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
            <strong style={{ fontSize: '1.65rem' }}>{word(q.baseDict, q.baseKana)}</strong>
            <span className="muted" style={{ fontSize: '0.95rem' }}>
              ({q.meaningDe})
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
                  justifyItems: 'center',
                  textAlign: 'center',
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
                        ? 'var(--accent-soft)'
                        : undefined
                    : undefined,
                }}
                onClick={() => handlePick(c.dict)}
              >
                <strong style={{ fontSize: '1.05rem' }}>{word(c.dict, c.kana)}</strong>
              </button>
            );
          })}
        </div>

        {picked && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 700, color: isCorrect ? 'var(--matcha, #16a34a)' : 'var(--accent)' }}>
                {isCorrect ? '✓ Richtig!' : <>✗ Richtig: {word(q.answerDict, q.answerKana)}</>}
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
      )}
    </div>
  );
}
