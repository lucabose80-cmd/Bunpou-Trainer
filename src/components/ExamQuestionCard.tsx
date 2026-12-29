import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { TtsSpeed } from '../types/grammar';
import { audioScript, examPartInfo, ExamItem } from '../utils/examEngine';
import { examText, examWordDisplay, hasWordSpaces } from '../utils/examScript';
import { getTtsBackend, isTtsSupported, speakConversation } from '../utils/tts';
import { JapaneseText, KnownKanjiContext } from './JapaneseText';

interface ExamQuestionCardProps {
  item: ExamItem;
  picked: number | undefined;
  /** Shows the solution, the explanation and the text of recordings. */
  revealed: boolean;
  onPick?: (index: number) => void;
  /** Exam mode: the recording plays once at normal speed. */
  playOnce?: { played: boolean; onPlayed: () => void };
}

const SPEAKER = { N: '', F: '女：', M: '男：' };

/** `{…}` in a prompt marks the underlined word. */
function Prompt({ text, interactive }: { text: string; interactive: boolean }) {
  return (
    <>
      {text.split(/(\{.+?\})/).map((part, i) => {
        if (!part) return null;
        const marked = part.startsWith('{');
        const content = (
          <JapaneseText text={marked ? part.slice(1, -1) : part} interactive={interactive} />
        );
        return marked ? (
          <span key={i} className="exam-underline">{content}</span>
        ) : (
          <span key={i}>{content}</span>
        );
      })}
    </>
  );
}

function AudioControls({ item, playOnce }: Pick<ExamQuestionCardProps, 'item' | 'playOnce'>) {
  const [playing, setPlaying] = useState<TtsSpeed | null>(null);
  const [failed, setFailed] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  if (!isTtsSupported()) {
    return (
      <p className="muted" style={{ margin: 0, fontSize: '0.84rem' }}>
        {getTtsBackend() === 'needs_apk_update'
          ? 'Für die Sprachausgabe ist ein App-Update nötig.'
          : 'Dieses Gerät hat keine Sprachausgabe. Die Aufnahme lässt sich nicht abspielen.'}
      </p>
    );
  }

  const play = (speed: TtsSpeed) => {
    stopRef.current?.();
    setFailed(false);
    setPlaying(speed);
    stopRef.current = speakConversation(audioScript(item), speed, (heard) => {
      stopRef.current = null;
      setPlaying(null);
      setFailed(!heard);
      if (heard) playOnce?.onPlayed();
    });
  };
  const stop = () => {
    stopRef.current?.();
    stopRef.current = null;
    setPlaying(null);
  };

  return (
    <div className="stack" style={{ gap: 6 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {playing ? (
          <button type="button" className="btn-secondary" onClick={stop}>
            <Square size={15} /> Stopp
          </button>
        ) : playOnce?.played ? (
          <span className="muted" style={{ fontSize: '0.84rem' }}>In der Prüfung läuft jede Aufnahme nur einmal.</span>
        ) : (
          <>
            <button type="button" className="btn-primary" onClick={() => play('normal')}>
              <Volume2 size={16} /> Anhören
            </button>
            {!playOnce && (
              <button type="button" className="btn-secondary" onClick={() => play('slow')}>
                <Volume2 size={15} /> Langsam
              </button>
            )}
          </>
        )}
      </div>
      {failed && (
        <span className="muted" style={{ fontSize: '0.82rem' }}>
          Es war nichts zu hören? Installiere in den Geräte-Einstellungen eine japanische Stimme.
        </span>
      )}
    </div>
  );
}

export function ExamQuestionCard({ item, picked, revealed, onPick, playOnce }: ExamQuestionCardProps) {
  const info = examPartInfo(item.part);
  const learnedCtx = useContext(KnownKanjiContext);
  const printedCtx = useMemo(
    () => ({ ...learnedCtx, printedAs: examWordDisplay(item.level, item.part) }),
    [learnedCtx, item.level, item.part],
  );
  // The solution of a question about kanji has to show the kanji and its reading.
  const asksKanji = item.part === 'kanjiReading' || item.part === 'orthography';
  const solutionCtx = asksKanji ? { ...learnedCtx, unknownKanjiMode: 'all_furigana' as const } : learnedCtx;
  const spaced = (value: string) => examText(value, item.level, item.part);
  // The word popover would give answers away before the solution is shown.
  const text = (value: string) => <JapaneseText text={spaced(value)} interactive={revealed} />;
  const hideChoices = item.choicesHidden && !revealed;

  return (
    <KnownKanjiContext.Provider value={printedCtx}>
    <div className={`stack ${hasWordSpaces(item.level, item.part) ? 'exam-spaced' : ''}`} style={{ gap: 14 }}>
      <div>
        <div className="exam-task">
          <JapaneseText text={spaced(info.taskJp)} interactive={false} />
        </div>
        <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.8rem' }}>{info.taskDe}</p>
      </div>

      {item.scene && <div className="exam-scene" role="img" aria-label="Szene">{item.scene}</div>}

      {item.passage && <div className="exam-passage">{text(item.passage)}</div>}

      {item.notice && (
        <div className="exam-notice">
          <strong>{text(item.notice.title)}</strong>
          <dl>
            {item.notice.rows.map(([label, value]) => (
              <div key={label}>
                <dt>{text(label)}</dt>
                <dd>{text(value)}</dd>
              </div>
            ))}
          </dl>
          {item.notice.notes?.map((note) => (
            <p key={note}>※ {text(note)}</p>
          ))}
        </div>
      )}

      {/* A quick response is only heard; every other question is also printed. */}
      {(item.part !== 'listenResponse' || revealed) && (
        <div className="exam-prompt">
          <Prompt text={spaced(item.prompt)} interactive={revealed} />
        </div>
      )}

      {item.audio && <AudioControls key={item.id} item={item} playOnce={playOnce} />}

      <div style={{ display: 'grid', gap: 8 }}>
        {item.shown.map((choice, i) => {
          const isRight = i === item.correct;
          const state = revealed ? (isRight ? 'right' : i === picked ? 'wrong' : undefined) : i === picked ? 'picked' : undefined;
          const content = item.plainChoices ? <span className="jp-text">{choice}</span> : text(choice);
          // With the solution the words can be tapped, so the row is no longer a button.
          return revealed ? (
            <div key={choice} className="exam-choice" data-state={state}>
              <span className="exam-choice-nr">{i + 1}</span>
              <span>{content}{isRight ? ' ✓' : ''}</span>
            </div>
          ) : (
            <button
              key={choice}
              type="button"
              className="exam-choice"
              data-state={state}
              aria-pressed={i === picked}
              onClick={() => onPick?.(i)}
            >
              <span className="exam-choice-nr">{i + 1}</span>
              {!hideChoices && <span>{content}</span>}
              {hideChoices && <span className="muted">Antwort {i + 1}</span>}
            </button>
          );
        })}
      </div>

      {revealed && (
        <div className={`feedback-box ${picked === item.correct ? 'feedback-correct' : 'feedback-wrong'}`}>
          <strong>{picked === item.correct ? 'Richtig!' : picked === undefined ? 'Nicht beantwortet' : 'Leider falsch'}</strong>
          <KnownKanjiContext.Provider value={solutionCtx}>
            <JapaneseText text={item.explanationDe} className="jp-prose" />
          </KnownKanjiContext.Provider>
          {item.audio && item.audio.length > 1 && (
            <div className="exam-transcript">
              {item.audio.map((line, i) => (
                <p key={i}>{SPEAKER[line.voice]}{text(line.jp)}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
    </KnownKanjiContext.Provider>
  );
}
