import { useState } from 'react';
import { Counter, COUNTER_GROUPS, DAY_READINGS, NUMBER_COLUMNS, PARTICLE_GROUPS } from '../data/referenceTables';
import { TtsSpeed } from '../types/grammar';
import { RubyText } from './RubyText';
import { SpeakButton } from './SpeakButton';

const COUNTERS = COUNTER_GROUPS.flatMap((group) => group.counters);

/** A reading, highlighted where it steps out of line. */
function Reading({ value }: { value?: string }) {
  if (!value) return <span className="muted">–</span>;
  return value.startsWith('!') ? <strong className="form-table-odd">{value.slice(1)}</strong> : <>{value}</>;
}

/** One reading per line, each one to listen to. */
function ReadingList({ rows, ttsSpeed }: { rows: [label: string, value: string][]; ttsSpeed: TtsSpeed }) {
  return (
    <div className="form-table-wrap">
      <table className="form-table">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td className="form-table-jp"><Reading value={value} /></td>
              <td className="form-table-speak">
                <SpeakButton text={value.replace('!', '')} speed={ttsSpeed} compact />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CompareCounters({ title, counters }: { title: string; counters: Counter[] }) {
  return (
    <section className="stack" style={{ gap: 8 }}>
      <h2>{title}</h2>
      <div className="form-table-wrap">
        <table className="form-table">
          <thead>
            <tr>
              <th scope="col">Zahl</th>
              {counters.map((c) => (
                <th key={c.id} scope="col">
                  <span className="form-table-jp"><RubyText text={c.nameRuby} interactive={false} /></span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 11 }, (_, i) => (
              <tr key={i}>
                <th scope="row">{i < 10 ? i + 1 : 'wie viele?'}</th>
                {counters.map((c) => (
                  <td key={c.id} className="form-table-jp">
                    <Reading value={i < 10 ? c.readings[i] : c.question} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function CounterSection({ ttsSpeed }: { ttsSpeed: TtsSpeed }) {
  const [id, setId] = useState(COUNTERS[0].id);
  const chosen = COUNTERS.find((c) => c.id === id) ?? COUNTERS[0];
  return (
    <>
      <p className="muted">Farbig sind die Lesungen, die sich verändern. Breite Tabellen kannst du zur Seite wischen.</p>
      <section className="stack" style={{ gap: 8 }}>
        <h2>Ein Zählwort</h2>
        <select className="search-input" aria-label="Zählwort" value={chosen.id} onChange={(e) => setId(e.target.value)}>
          {COUNTERS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nameRuby.replace(/^.*\[(.+)\]$/, '$1')} – {c.useDe}
            </option>
          ))}
        </select>
        <ReadingList
          ttsSpeed={ttsSpeed}
          rows={[...chosen.readings.map((r, i): [string, string] => [String(i + 1), r]), ['wie viele?', chosen.question]]}
        />
      </section>
      {COUNTER_GROUPS.map((group) => (
        <CompareCounters key={group.titleDe} title={group.titleDe} counters={group.counters} />
      ))}
      <section className="stack" style={{ gap: 8 }}>
        <h2>Große Zahlen</h2>
        <div className="form-table-wrap">
          <table className="form-table">
            <thead>
              <tr>
                <th scope="col">Zahl</th>
                {NUMBER_COLUMNS.map((col) => (
                  <th key={col.headDe} scope="col">
                    <small className="muted">{col.headDe}</small>
                    <span className="form-table-jp"><RubyText text={col.nameRuby} interactive={false} /></span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 10 }, (_, i) => (
                <tr key={i}>
                  <th scope="row">{i + 1}</th>
                  {NUMBER_COLUMNS.map((col) => (
                    <td key={col.headDe} className="form-table-jp"><Reading value={col.readings[i]} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted">4, 7 und 9 haben je eine zweite Lesung (し, しち, く), die bei manchen Zählwörtern gilt.</p>
      </section>
      <section className="stack" style={{ gap: 8 }}>
        <h2>Tage im Monat</h2>
        <p className="muted">Ein Tag als Dauer heißt いちにち, der Erste des Monats ついたち.</p>
        <ReadingList ttsSpeed={ttsSpeed} rows={DAY_READINGS.map((r, i) => [`${i + 1}.`, r])} />
      </section>
    </>
  );
}

export function ParticleSection({ ttsSpeed }: { ttsSpeed: TtsSpeed }) {
  return (
    <>
      {PARTICLE_GROUPS.map((group) => (
        <section key={group.titleDe} className="stack" style={{ gap: 8 }}>
          <h2>{group.titleDe}</h2>
          <div className="form-table-wrap">
            <table className="form-table particle-table">
              <tbody>
                {group.uses.map((use) => (
                  <tr key={use.example}>
                    <th scope="row" className="form-table-jp">{use.particle}</th>
                    <td>
                      <strong>{use.useDe}</strong>
                      <span className="form-table-jp"><RubyText text={use.example} interactive={false} /></span>
                      <small className="muted">{use.de}</small>
                    </td>
                    <td className="form-table-speak">
                      <SpeakButton text={use.example} speed={ttsSpeed} compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
