import { User } from 'firebase/auth';
import { useState } from 'react';
import { APP_VERSION } from '../data/appMeta';
import { AppSettings, ColorSchemePreference, UnknownKanjiMode } from '../types/grammar';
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
  user: User | null;
  knownKanjiCount: number;
  knownVocabCount: number;
  knownKanjiUpdatedAt: string | null;
  onSignInEmail: (email: string, pass: string, isRegister: boolean) => Promise<void>;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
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
  user,
  knownKanjiCount,
  knownVocabCount,
  knownKanjiUpdatedAt,
  onSignInEmail,
  onSignInGoogle,
  onSignOut,
}: SettingsDialogProps) {
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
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

  const handleAuthSubmit = async (isRegister: boolean) => {
    if (!authEmail.trim() || !authPass.trim()) {
      setAuthMsg('Bitte E-Mail und Passwort eingeben.');
      return;
    }
    setAuthBusy(true);
    setAuthMsg(null);
    try {
      await onSignInEmail(authEmail.trim(), authPass, isRegister);
      setAuthPass('');
      setAuthMsg(isRegister ? 'Konto erstellt und verbunden.' : 'Erfolgreich angemeldet.');
    } catch (err) {
      setAuthMsg(err instanceof Error ? err.message : 'Anmeldung fehlgeschlagen.');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <ModalDialog open={open} onClose={onClose} title="Einstellungen">
      <div>
        <div className="setting-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <div>
            <strong>Dynamische Vokabelhilfe</strong>
            <div className="muted" style={{ fontSize: '0.8rem' }}>
              Bereits gelernte Wörter werden ausgeblendet ({knownVocabCount} bekannt).
            </div>
          </div>
          <div className="segmented" style={{ width: '100%' }}>
            {(
              [
                { id: 'dynamic', label: 'Dynamisch' },
                { id: 'always', label: 'Immer' },
                { id: 'off', label: 'Aus' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                style={{ flex: 1 }}
                className={settings.vocabHelpMode === opt.id ? 'active' : ''}
                onClick={() => onUpdateSettings({ vocabHelpMode: opt.id })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <div>
            <strong>Unbekannte Kanji</strong>
            <div className="muted" style={{ fontSize: '0.8rem' }}>
              Gelernte Kanji aus dem Kanji-Trainer erscheinen ohne Furigana (antippen für Lesung).
            </div>
          </div>
          <div className="segmented" style={{ width: '100%' }}>
            {(
              [
                { id: 'furigana', label: 'Furigana' },
                { id: 'hiragana', label: 'Nur Hiragana' },
                { id: 'all_furigana', label: 'Alle Furigana' },
              ] as { id: UnknownKanjiMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                style={{ flex: 1 }}
                className={settings.unknownKanjiMode === opt.id ? 'active' : ''}
                onClick={() => onUpdateSettings({ unknownKanjiMode: opt.id })}
              >
                {opt.label}
              </button>
            ))}
          </div>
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
        <div className="eyebrow">Kanji-Sync &amp; Konto</div>
        <div className="auth-box">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
            <span className="sync-pill">{knownKanjiCount} gelernte Kanji im Cache</span>
            {knownKanjiUpdatedAt && (
              <span className="muted" style={{ fontSize: '0.75rem' }}>
                Stand: {new Date(knownKanjiUpdatedAt).toLocaleDateString('de-DE')}
              </span>
            )}
          </div>

          {user ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="muted" style={{ fontSize: '0.84rem' }}>
                Verbunden als <strong>{user.email || 'Nutzer'}</strong>
              </span>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: 36, fontSize: '0.82rem' }}
                onClick={() => void onSignOut()}
              >
                Abmelden
              </button>
            </div>
          ) : (
            <div className="stack" style={{ gap: 8 }}>
              <input
                type="email"
                className="auth-input"
                placeholder="E-Mail"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                autoComplete="email"
              />
              <input
                type="password"
                className="auth-input"
                placeholder="Passwort"
                value={authPass}
                onChange={(e) => setAuthPass(e.target.value)}
                autoComplete="current-password"
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ minHeight: 38, fontSize: '0.84rem', flex: 1 }}
                  disabled={authBusy}
                  onClick={() => void handleAuthSubmit(false)}
                >
                  Anmelden
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ minHeight: 38, fontSize: '0.84rem', flex: 1 }}
                  disabled={authBusy}
                  onClick={() => void handleAuthSubmit(true)}
                >
                  Registrieren
                </button>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: 38, fontSize: '0.84rem' }}
                disabled={authBusy}
                onClick={() => {
                  setAuthBusy(true);
                  setAuthMsg(null);
                  onSignInGoogle()
                    .then(() => setAuthMsg('Mit Google verbunden.'))
                    .catch((e) => setAuthMsg(e instanceof Error ? e.message : 'Google-Login fehlgeschlagen.'))
                    .finally(() => setAuthBusy(false));
                }}
              >
                Mit Google anmelden
              </button>
            </div>
          )}
          {authMsg && <div className="muted" style={{ fontSize: '0.8rem' }}>{authMsg}</div>}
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
