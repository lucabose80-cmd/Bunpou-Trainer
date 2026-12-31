import { useContext, useMemo, useRef, useState } from 'react';
import { Eye } from 'lucide-react';
import { FORM_LESSON_BY_ID, FormId } from '../data/formLessons';
import { GrammarProgress } from '../types/grammar';
import { getFormProgress, isWrittenFormCorrect } from '../utils/formDrill';
import { DailyExtra, DailyExtraKind, DailyExtraQuestion } from '../utils/dailyExtras';
import { countJapaneseChars, MAX_CHARS_PER_MINUTE, stripRuby } from '../utils/rubyParser';
import { getTtsBackend, stopSpeaking } from '../utils/tts';
import { normalizeVocabKey } from '../utils/vocabKnowledge';
import { KnownKanjiContext } from './JapaneseText';
import { RubyText } from './RubyText';
import { ShadowingCard } from './ShadowingCard';
import { SpeakButton } from './SpeakButton';
import { StageNote } from './StageNote';
import { TimedReading } from './TimedReading';
import { WrittenVocabAnswer } from './WrittenVocabAnswer';

const KIND_LABELS: Record<DailyExtraKind, string> = {
  vocab: 'Vokabel-Quiz',
  conjugation: 'Formen',
  listening: 'Hörverstehen',
  reading: 'Leseverstehen',
  shadowing: 'Nachsprechen',
};

interface DailyExtraCardProps {
  extra: DailyExtra;
  nextLabel: string;
  onAnswer: (correct: boolean) => void;
  /** Moves the level of a conjugation, in addition to `onAnswer`. */
  onFormAnswer: (form: FormId, correct: boolean) => void;
  progressMap: Record<string, GrammarProgress>;
  romajiEnabled: boolean;
  onVocabLookup: (key: string) => void;
  onVocabQuiz: (key: string, isCorrect: boolean, written: boolean) => void;
  onReadTime: (key: string, sec: number) => void;
  onVocabUnassisted: (keys: string[]) => void;
  onComplete: (key: string, score: number, total: number) => void;
  onNext: () => void;
}

/** One task from the practice area inside the daily session. Change `key` for a new task. */
export function DailyExtraCard({
  extra,
  nextLabel,
  onAnswer,
  onFormAnswer,
  progressMap,
  romajiEnabled,
  onVocabLookup,
  onVocabQuiz,
  onVocabUnassisted,
  onReadTime,
  onComplete,
  onNext,
}: DailyExtraCardProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState(false);
  const kanji = useContext(KnownKanjiContext);
  const lookedUpRef = useRef(new Set<string>());
  // Like in the reading trainer: furigana inside texts, and looked-up words do not count as understood.
  const textKanji = useMemo(
    () => ({
      ...kanji,
      unknownKanjiMode: 'furigana' as const,
      onVocabLookup: (key: string) => {
        lookedUpRef.current.add(normalizeVocabKey(key));
        kanji.onVocabLookup?.(key);
      },
    }),
    [kanji],
  );
  const isListening = extra.kind === 'listening';
  const [spoken, setSpoken] = useState(false);
  const done = extra.shadowing ? spoken : extra.questions.every((q) => answers[q.id]);
  const showText = !isListening || revealed || done || getTtsBackend() === 'unavailable';

  const handlePick = (q: DailyExtraQuestion, value: string) => {
    if (answers[q.id]) return;
    const next = { ...answers, [q.id]: value };
    const ok = value === q.answer;
    setAnswers(next);
    onAnswer(ok);
    if (q.form) onFormAnswer(q.form, ok);
    if (q.vocabKey && extra.kind === 'vocab') {
      onVocabQuiz(q.vocabKey, ok, Boolean(q.written));
    } else if (q.vocabKey) {
      if (ok) onVocabUnassisted([q.vocabKey]);
      else onVocabLookup(q.vocabKey);
    }
    if (!extra.progressKey || !extra.questions.every((x) => next[x.id])) return;
    const score = extra.questions.filter((x) => next[x.id] === x.answer).length;
    onComplete(extra.progressKey, score, extra.questions.length);
    if (score === extra.questions.length && !revealed) {
      onVocabUnassisted((extra.textVocabKeys ?? []).filter((key) => !lookedUpRef.current.has(key)));
    }
  };

  const wordRow = (q: DailyExtraQuestion) => (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
      <strong style={{ fontSize: '1.5rem' }}>
        <RubyText text={q.wordRuby!} interactive={false} />
      </strong>
      {q.wordNote && <span className="muted" style={{ fontSize: '0.88rem' }}>{q.wordNote}</span>}
    </div>
  );

  return (
    <article className="card stack" style={{ gap: 14 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <span className={`badge ${extra.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{extra.level}</span>
        <span className="badge badge-type">{KIND_LABELS[extra.kind]}</span>
      </div>
      <div>
        <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
          <RubyText text={extra.titleRuby} />
        </h2>
        {extra.introDe && (
          <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.84rem' }}>{extra.introDe}</p>
        )}
      </div>

      {extra.shadowing &&
        (spoken ? (
          <strong role="status">Geschafft! Laut mitsprechen trainiert Aussprache und Hören zugleich.</strong>
        ) : (
          <ShadowingCard sentences={extra.shadowing} onSentenceDone={onAnswer} onComplete={() => setSpoken(true)} />
        ))}

      {extra.timed && extra.textRuby && !done && (
        <TimedReading
          units={countJapaneseChars(extra.textRuby)}
          unitDe="Zeichen"
          maxPerMinute={MAX_CHARS_PER_MINUTE}
          times={extra.readTimes}
          onFinish={(sec) => extra.progressKey && onReadTime(extra.progressKey, sec)}
        >
          <div style={{ fontSize: '1.12rem', lineHeight: 2.05 }}>
            <KnownKanjiContext.Provider value={textKanji}>
              <RubyText text={extra.textRuby} />
            </KnownKanjiContext.Provider>
          </div>
        </TimedReading>
      )}

      {extra.textRuby && (!extra.timed || done) && (
        <div className="stack" style={{ gap: 10, padding: 16, borderRadius: 12, background: 'var(--surface-2)' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <SpeakButton text={extra.spokenJp ?? stripRuby(extra.textRuby)} speed="normal" label={isListening ? 'Anhören' : 'Vorlesen'} />
            <SpeakButton text={extra.spokenJp ?? stripRuby(extra.textRuby)} speed="slow" label="Langsam" />
            {!showText && (
              <button type="button" className="btn-ghost" onClick={() => setRevealed(true)}>
                <Eye size={15} /> Text zeigen
              </button>
            )}
          </div>
          {showText && (
            <div style={{ fontSize: '1.12rem', lineHeight: 2.05 }}>
              <KnownKanjiContext.Provider value={textKanji}>
                <RubyText text={extra.textRuby} />
              </KnownKanjiContext.Provider>
            </div>
          )}
        </div>
      )}

      {extra.questions.map((q, qi) => {
        const picked = answers[q.id];
        return (
          <div key={q.id} className="stack" style={{ gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <strong style={{ fontSize: '0.94rem' }}>
                {extra.questions.length > 1 ? `${qi + 1}. ` : ''}
                {q.promptDe}
              </strong>
              {q.form && (
                <StageNote stage={getFormProgress(progressMap, q.form).mastery} subject={FORM_LESSON_BY_ID.get(q.form)!.titleDe} />
              )}
            </div>
            {q.wordRuby && q.form && wordRow(q)}
            {q.written && q.vocabKey && (
              <WrittenVocabAnswer
                vocabKey={q.vocabKey}
                de={q.wordNote ?? ''}
                romajiEnabled={romajiEnabled}
                check={q.accepted && ((typed) => isWrittenFormCorrect(typed, q.accepted!))}
                onAnswer={(ok, typed) => handlePick(q, ok ? q.answer : typed || '?')}
              />
            )}
            {q.wordRuby && !q.form && (!q.written || picked) && wordRow(q)}
            {q.choices.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
              {q.choices.map((c) => {
                const mark = !picked ? null : c.value === q.answer ? 'matcha' : c.value === picked ? 'accent' : null;
                return (
                  <button
                    key={c.value}
                    type="button"
                    className="btn-secondary"
                    disabled={Boolean(picked)}
                    style={{
                      padding: '10px 12px',
                      textAlign: 'left',
                      opacity: 1,
                      ...(mark && { borderColor: `var(--${mark})`, background: `var(--${mark}-soft)` }),
                    }}
                    onClick={() => handlePick(q, c.value)}
                  >
                    {c.ruby ? <RubyText text={c.ruby} interactive={false} /> : c.value}
                  </button>
                );
              })}
            </div>}
            {picked && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }} role="status">
                <span>
                  <strong style={{ color: picked === q.answer ? 'var(--matcha)' : 'var(--accent)' }}>
                    {picked === q.answer
                      ? 'Richtig!'
                      : !q.written
                        ? 'Nicht ganz, die richtige Antwort ist markiert.'
                        : q.form
                          ? 'Nicht ganz.'
                          : 'Nicht ganz, die richtige Antwort steht oben. Morgen kommt das Wort noch einmal.'}
                  </strong>{' '}
                  {q.written && q.answerRuby && (
                    <>Richtig ist <strong><RubyText text={q.answerRuby} interactive={false} /></strong>. </>
                  )}
                  {q.explanationDe && (
                    <RubyText text={q.explanationDe} className="jp-prose muted" />
                  )}
                </span>
                {q.speakText && <SpeakButton text={q.speakText} compact />}
              </div>
            )}
          </div>
        );
      })}

      {done && (
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            stopSpeaking();
            onNext();
          }}
        >
          {nextLabel}
        </button>
      )}
    </article>
  );
}
