import { useContext, useState } from 'react';
import { CONJUGATION_ADJS, CONJUGATION_VERBS } from '../data/conjugationBank';
import { FORM_LESSONS } from '../data/formLessons';
import { TtsSpeed } from '../types/grammar';
import {
  ADJ_COLUMNS,
  ADJ_ROW_GROUPS,
  ENDING_COLUMNS,
  ENDING_ROWS,
  GROUP_COLUMNS,
  RowGroup,
  VERB_ROW_GROUPS,
} from '../utils/formTables';
import { resolveKanjiToken } from '../utils/knownKanjiSync';
import { parseRuby } from '../utils/rubyParser';
import { FormRuleBlock } from './FormLessonCard';
import { KnownKanjiContext } from './JapaneseText';
import { CounterSection, ParticleSection } from './ReferenceSections';
import { RubyText } from './RubyText';
import { SpeakButton } from './SpeakButton';

type Section = 'verbs' | 'adjectives' | 'counters' | 'particles' | 'rules';

const SECTIONS: [Section, string][] = [
  ['verbs', 'Verben'],
  ['adjectives', 'Adjektive'],
  ['counters', 'Zählen'],
  ['particles', 'Partikeln'],
  ['rules', 'Regeln'],
];

const jp = (text: string | null) =>
  text === null ? <span className="muted">–</span> : <RubyText text={text} interactive={false} />;

interface Word {
  dict: string;
  ruby: string;
  meaningDe: string;
  noteDe?: string;
}

/** A list of words to choose from and all forms of the chosen one. */
function WordTable<T extends Word>({
  label,
  words,
  groups,
  ttsSpeed,
}: {
  label: string;
  words: T[];
  groups: RowGroup<T>[];
  ttsSpeed: TtsSpeed;
}) {
  const ctx = useContext(KnownKanjiContext);
  const [dict, setDict] = useState(words[0].dict);
  const word = words.find((w) => w.dict === dict) ?? words[0];
  // Options take plain text only: the same kanji rule as everywhere, without furigana.
  const optionText = (ruby: string) =>
    parseRuby(ruby)
      .map((seg) => {
        if (seg.type === 'text') return seg.value;
        const token = resolveKanjiToken(seg.base, seg.rt, ctx.knownKanjiSet, 'hiragana');
        return token.display === 'plain' ? token.text : token.display === 'known_kanji' ? token.base : token.reading;
      })
      .join('');

  return (
    <section className="stack" style={{ gap: 8 }}>
      <h2>{label}</h2>
      <select className="search-input" aria-label={label} value={word.dict} onChange={(e) => setDict(e.target.value)}>
        {words.map((w) => (
          <option key={w.dict} value={w.dict}>
            {optionText(w.ruby)} – {w.meaningDe}
          </option>
        ))}
      </select>
      {word.noteDe && (
        <p className="muted"><RubyText text={word.noteDe} interactive={false} /></p>
      )}
      <div className="form-table-wrap">
        <table className="form-table">
          {groups.map((group) => (
            <tbody key={group.titleDe}>
              <tr className="form-table-group">
                <th colSpan={3} scope="colgroup">{group.titleDe}</th>
              </tr>
              {group.rows.map((row) => {
                const value = row.build(word);
                return (
                  <tr key={row.id}>
                    <th scope="row">{row.labelDe}</th>
                    <td className="form-table-jp">{jp(value)}</td>
                    <td className="form-table-speak">
                      {value !== null && <SpeakButton text={value} speed={ttsSpeed} compact />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  );
}

/** Several words side by side, one form per line. */
function CompareTable<T extends Word>({
  title,
  columns,
  groups,
}: {
  title: string;
  columns: { headDe: string; word: T }[];
  groups: RowGroup<T>[];
}) {
  return (
    <section className="stack" style={{ gap: 8 }}>
      <h2>{title}</h2>
      <div className="form-table-wrap">
        <table className="form-table">
          <thead>
            <tr>
              <th scope="col">Form</th>
              {columns.map(({ headDe, word }) => (
                <th key={word.dict} scope="col">
                  <small className="muted">{headDe}</small>
                  <span className="form-table-jp">{jp(word.ruby)}</span>
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group) => (
            <tbody key={group.titleDe}>
              <tr className="form-table-group">
                <th colSpan={columns.length + 1} scope="colgroup"><span>{group.titleDe}</span></th>
              </tr>
              {group.rows.filter((row) => row.id !== 'dict').map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.labelDe}</th>
                  {columns.map(({ word }) => (
                    <td key={word.dict} className="form-table-jp">{jp(row.build(word))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  );
}

/** Looking things up: nothing here is asked, counted or saved. */
export function FormTablesView({ ttsSpeed }: { ttsSpeed: TtsSpeed }) {
  const [section, setSection] = useState<Section>('verbs');

  return (
    <div className="stack">
      <div className="segmented" style={{ flexWrap: 'wrap' }} role="group" aria-label="Tabellen wählen">
        {SECTIONS.map(([id, label]) => (
          <button key={id} type="button" className={section === id ? 'active' : ''} onClick={() => setSection(id)}>
            {label}
          </button>
        ))}
      </div>

      {section === 'verbs' && (
        <>
          <WordTable label="Alle Formen eines Verbs" words={CONJUGATION_VERBS} groups={VERB_ROW_GROUPS} ttsSpeed={ttsSpeed} />
          <CompareTable title="Verbgruppen im Vergleich" columns={GROUP_COLUMNS} groups={VERB_ROW_GROUPS} />
          <section className="stack" style={{ gap: 8 }}>
            <h2>u-Verben nach Endung</h2>
            <p className="muted">Nach rechts wischen für weitere Formen.</p>
            <div className="form-table-wrap">
              <table className="form-table">
                <thead>
                  <tr>
                    <th scope="col">Endung</th>
                    {ENDING_COLUMNS.map((col) => <th key={col.id} scope="col">{col.labelDe}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {ENDING_ROWS.map(({ headDe, word }) => (
                    <tr key={word.dict}>
                      <th scope="row">
                        <small className="muted">{headDe}</small>
                        <span className="form-table-jp">{jp(word.ruby)}</span>
                      </th>
                      {ENDING_COLUMNS.map((col) => (
                        <td key={col.id} className="form-table-jp">{jp(col.build(word))}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {section === 'adjectives' && (
        <>
          <CompareTable title="Adjektive und Nomen" columns={ADJ_COLUMNS} groups={ADJ_ROW_GROUPS} />
          <WordTable label="Alle Formen eines Adjektivs" words={CONJUGATION_ADJS} groups={ADJ_ROW_GROUPS} ttsSpeed={ttsSpeed} />
        </>
      )}

      {section === 'counters' && <CounterSection ttsSpeed={ttsSpeed} />}
      {section === 'particles' && <ParticleSection ttsSpeed={ttsSpeed} />}

      {section === 'rules' &&
        FORM_LESSONS.map((lesson) => (
          <details key={lesson.id} className="card form-reference">
            <summary>
              <span className={`badge ${lesson.level === 'N5' ? 'badge-n5' : 'badge-n4'}`}>{lesson.level}</span>
              <strong>{lesson.titleDe}</strong>
            </summary>
            <div className="stack" style={{ marginTop: 12 }}>
              <p style={{ margin: 0, lineHeight: 1.55 }}><RubyText text={lesson.summaryDe} className="jp-prose" interactive={false} /></p>
              {lesson.rules.map((rule) => <FormRuleBlock key={rule.labelDe} rule={rule} ttsSpeed={ttsSpeed} />)}
              <h3 style={{ fontSize: '1.02rem' }}>Ausnahmen &amp; Stolperfallen</h3>
              {lesson.exceptions.map((rule) => <FormRuleBlock key={rule.labelDe} rule={rule} ttsSpeed={ttsSpeed} isException />)}
              <div style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>
                <strong>Merkhilfe:</strong> <RubyText text={lesson.tipDe} className="jp-prose" interactive={false} />
              </div>
            </div>
          </details>
        ))}
    </div>
  );
}
