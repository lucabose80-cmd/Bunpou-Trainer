import { useState } from 'react';
import { APP_VERSION } from '../data/appMeta';
import { AppSettings, ColorSchemePreference } from '../types/grammar';
import { getSystemPrefersDark } from '../utils/theme';
import { ModalDialog } from './ModalDialog';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportBackup: () => void;
  onImportBackup: (json: string) => void;
  onResetProgress: () => void;
  onCheckUpdates: () => Promise<string>;
}

export function SettingsDialog({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onResetProgress,
  onCheckUpdates,
}: SettingsDialogProps) {
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);
  const systemDark = getSystemPrefersDark();

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportBackup(text);
      setUpdateMsg('Backup erfolgreich importiert.');
    } catch {
      setUpdateMsg('Fehler: Backup-Datei konnte nicht gelesen werden.');
    }
    e.target.value = '';
  };

  return (
    <ModalDialog open={open} onClose={onClose} title="Einstellungen">
      <div>
        <div className="setting-row">
          <div>
            <strong>Furigana anzeigen</strong>
            <div className="muted" style={{ fontSize: '0.8rem' }}>Lesungen über Kanji einblenden</div>
          </div>
          <button
            type="button"
            className="pill-toggle"
            aria-pressed={settings.furiganaEnabled}
            onClick={() => onUpdateSettings({ furiganaEnabled: !settings.furiganaEnabled })}
          >
            {settings.furiganaEnabled ? 'An' : 'Aus'}
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>Romaji → Hiragana</strong>
            <div className="muted" style={{ fontSize: '0.8rem' }}>Direkt auf deutscher Tastatur schreiben</div>
          </div>
          <button
            type="button"
            className="pill-toggle"
            aria-pressed={settings.romajiConverterEnabled}
            onClick={() => onUpdateSettings({ romajiConverterEnabled: !settings.romajiConverterEnabled })}
          >
            {settings.romajiConverterEnabled ? 'An' : 'Aus'}
          </button>
        </div>

        <div className="setting-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <strong>Erscheinungsbild</strong>
          <div className="segmented" style={{ width: '100%' }}>
            {(
              [
                { id: 'system', label: `System (${systemDark ? 'Dunkel' : 'Hell'})` },
                { id: 'light', label: 'Hell' },
                { id: 'dark', label: 'Dunkel' },
              ] as { id: ColorSchemePreference; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                style={{ flex: 1 }}
                className={settings.colorScheme === opt.id ? 'active' : ''}
                onClick={() => onUpdateSettings({ colorScheme: opt.id })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <div>
            <strong>Tagesziel</strong>
            <div className="muted" style={{ fontSize: '0.8rem' }}>Aufgaben pro Tag</div>
          </div>
          <div className="segmented">
            {[5, 8, 12, 15].map((goal) => (
              <button
                key={goal}
                type="button"
                className={settings.dailyGoal === goal ? 'active' : ''}
                onClick={() => onUpdateSettings({ dailyGoal: goal })}
              >
                {goal}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">App &amp; Updates</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span className="muted">Version {APP_VERSION}</span>
          <button
            type="button"
            className="btn-secondary"
            style={{ minHeight: 38, fontSize: '0.84rem' }}
            onClick={async () => {
              setUpdateMsg('Prüfe …');
              const msg = await onCheckUpdates();
              setUpdateMsg(msg);
            }}
          >
            Auf Updates prüfen
          </button>
        </div>
        {updateMsg && <div className="muted" style={{ fontSize: '0.82rem' }}>{updateMsg}</div>}
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">Daten &amp; Backup</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={onExportBackup}>
            Backup exportieren
          </button>
          <label className="btn-secondary" style={{ cursor: 'pointer' }}>
            Backup importieren
            <input type="file" accept="application/json" className="visually-hidden" onChange={handleImportFile} />
          </label>
          <button type="button" className="btn-ghost" style={{ color: 'var(--accent)' }} onClick={onResetProgress}>
            Fortschritt zurücksetzen
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
