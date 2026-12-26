import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  User,
} from 'firebase/auth';
import { BookOpen, Home, Languages, Settings } from 'lucide-react';
import { GrammarDetailDialog } from './components/GrammarDetailDialog';
import { HomeView } from './components/HomeView';
import { KnownKanjiContext } from './components/JapaneseText';
import { LibraryView } from './components/LibraryView';
import { SessionView } from './components/SessionView';
import { SettingsDialog } from './components/SettingsDialog';
import { UpdateBanner } from './components/UpdateBanner';
import { VocabView } from './components/VocabView';
import { auth } from './firebase';
import { signInWithGoogleUnified, signOutUnified } from './utils/nativeAuth';
import {
  AppSettings,
  Exercise,
  GrammarPoint,
  SessionConfig,
  UserState,
} from './types/grammar';
import { ApkUpdateInfo, checkForApkUpdate } from './utils/apkUpdateCheck';
import {
  KnownKanjiCache,
  loadCachedKnownKanji,
  subscribeKnownKanji,
} from './utils/knownKanjiSync';
import {
  mergeRemoteKnownVocab,
  scheduleKnownVocabSync,
  subscribeKnownVocab,
} from './utils/knownVocabSync';
import {
  ensureDailySyncCode,
  loadCachedSyncCode,
  pushDailySyncNow,
  rotateDailySyncCode,
  pushResetHourToNihongo,
  scheduleDailySyncPush,
  subscribeSharedResetHour,
} from './utils/dailySyncWriter';
import {
  loadDailyResetHour,
  loadDailyResetHourUpdatedAt,
  saveDailyResetHourLocal,
} from './utils/resetHour';
import { getTodayKey, normalizeRollover } from './utils/storage';
import {
  checkOtaUpdate,
  initOfflineFirstOtaUpdater,
  isNativeAndroid,
  notifyNativeAppResumed,
  OtaCheckResult,
} from './utils/nativeUpdater';
import { buildSession, recordExerciseResult } from './utils/sessionEngine';
import {
  exportUserStateJson,
  importUserStateJson,
  loadUserState,
  resetUserState,
  saveUserState,
} from './utils/storage';
import { applyColorScheme, COLOR_SCHEME_STORAGE_KEY } from './utils/theme';
import {
  countKnownVocab,
  recordVocabLookup,
  recordVocabUnassistedExposure,
  setVocabKnownManual,
} from './utils/vocabKnowledge';

type Tab = 'home' | 'library' | 'vocab';

export function App() {
  const [state, setState] = useState<UserState>(() => loadUserState());
  const [tab, setTab] = useState<Tab>('home');
  const [activeSession, setActiveSession] = useState<{ config: SessionConfig; exercises: Exercise[] } | null>(null);
  const [selectedGrammar, setSelectedGrammar] = useState<GrammarPoint | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [otaUpdate, setOtaUpdate] = useState<OtaCheckResult | null>(null);
  const [apkUpdate, setApkUpdate] = useState<ApkUpdateInfo | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [dailySyncCode, setDailySyncCode] = useState<string | null>(() => loadCachedSyncCode());
  const [resetHour, setResetHour] = useState<number>(() => loadDailyResetHour());

  useEffect(() => {
    if (!user?.uid) return undefined;
    return subscribeSharedResetHour(user.uid, dailySyncCode, (hour, updatedAt, source) => {
      if (updatedAt > loadDailyResetHourUpdatedAt()) {
        saveDailyResetHourLocal(hour, updatedAt);
        setResetHour(hour);
        setState((prev) => normalizeRollover(prev));
        if (source === 'aufgabenliste') {
          void pushResetHourToNihongo(user.uid, dailySyncCode, hour, updatedAt);
        }
      }
    });
  }, [user?.uid, dailySyncCode]);
  const dismissedApkSessionRef = useRef<string | null>(null);
  const lastResumeCheckRef = useRef<number>(0);
  const [knownKanjiCache, setKnownKanjiCache] = useState<KnownKanjiCache>(() => loadCachedKnownKanji());
  const [forceRevealAll, setForceRevealAll] = useState(false);

  const knownKanjiSet = useMemo(() => new Set(knownKanjiCache.kanji), [knownKanjiCache.kanji]);

  useEffect(() => {
    saveUserState(state);
  }, [state]);

  useEffect(() => {
    applyColorScheme(state.settings.colorScheme);
  }, [state.settings.colorScheme]);

  // Firebase Auth & shared knownKanji + knownVocab Firestore listeners
  // Firebase Auth & shared knownKanji Firestore listener + daily sync code
  useEffect(() => {
    void getRedirectResult(auth).catch(() => undefined);
    let unsubKanji: (() => void) | null = null;
    let unsubVocab: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (unsubKanji) {
        unsubKanji();
        unsubKanji = null;
      }
      if (unsubVocab) {
        unsubVocab();
        unsubVocab = null;
      }
      if (nextUser) {
        unsubKanji = subscribeKnownKanji(nextUser.uid, (cache) => {
          setKnownKanjiCache(cache);
        });
        unsubVocab = subscribeKnownVocab(nextUser.uid, (payload) => {
          setState((prev) => ({
            ...prev,
            vocabKnowledge: mergeRemoteKnownVocab(prev.vocabKnowledge, payload),
          }));
        });
        void ensureDailySyncCode(nextUser.uid)
          .then((code) => setDailySyncCode(code))
          .catch((err) => console.warn('Daily sync code init deferred:', err));
      } else {
        setDailySyncCode(null);
      }
    });
    return () => {
      unsubAuth();
      if (unsubKanji) unsubKanji();
      if (unsubVocab) unsubVocab();
    };
  }, []);

  // Debounced sync of vocabKnowledge to users/{uid}/shared/knownVocab
  useEffect(() => {
    scheduleKnownVocabSync(user?.uid ?? null, state.vocabKnowledge);
  }, [user?.uid, state.vocabKnowledge]);
  // Debounced push of today's progress to dailySync/{syncCode} for Aufgabenliste
  useEffect(() => {
    scheduleDailySyncPush(user?.uid ?? null, dailySyncCode, 'bunpou', {
      date: state.todayStats.date,
      answered: state.todayStats.answered,
      correct: state.todayStats.correct,
      goal: state.settings.dailyGoal,
      streakDays: state.streakDays,
    });
  }, [
    user?.uid,
    dailySyncCode,
    state.todayStats.date,
    state.todayStats.answered,
    state.todayStats.correct,
    state.settings.dailyGoal,
    state.streakDays,
  ]);

  // Sync theme changes across tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === COLOR_SCHEME_STORAGE_KEY) {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system';
        setState((prev) => ({
          ...prev,
          settings: { ...prev.settings, colorScheme: next },
        }));
      }
      if (e.key === 'known_kanji_cache') {
        setKnownKanjiCache(loadCachedKnownKanji());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // OTA & App-Hub APK checks on Android startup & resume
  useEffect(() => {
    if (!isNativeAndroid()) return;
    let active = true;
    void initOfflineFirstOtaUpdater((res) => {
      if (active) setOtaUpdate(res);
    });
    void checkForApkUpdate({ force: true }).then((info) => {
      if (active && info && dismissedApkSessionRef.current !== info.versionKey) {
        setApkUpdate(info);
      }
    });

    const listenerPromise = CapApp.addListener('appStateChange', ({ isActive }) => {
      if (user?.uid && dailySyncCode) {
        void pushDailySyncNow(user.uid, dailySyncCode, 'bunpou', {
          date: state.todayStats.date,
          answered: state.todayStats.answered,
          correct: state.todayStats.correct,
          goal: state.settings.dailyGoal,
          streakDays: state.streakDays,
        }).catch(() => undefined);
      }
      if (!isActive) return;
      void notifyNativeAppResumed();
      const now = Date.now();
      if (now - lastResumeCheckRef.current > 60_000) {
        lastResumeCheckRef.current = now;
        void checkOtaUpdate().then((res) => {
          if (active && res.status === 'ready' && res.applyNow) {
            setOtaUpdate(res);
          }
        });
        void checkForApkUpdate({ force: true }).then((info) => {
          if (active && info && dismissedApkSessionRef.current !== info.versionKey) {
            setApkUpdate(info);
          }
        });
      }
    });

    const onVisibility = () => {
      if (document.visibilityState === 'hidden' && user?.uid && dailySyncCode) {
        void pushDailySyncNow(user.uid, dailySyncCode, 'bunpou', {
          date: state.todayStats.date,
          answered: state.todayStats.answered,
          correct: state.todayStats.correct,
          goal: state.settings.dailyGoal,
          streakDays: state.streakDays,
        }).catch(() => undefined);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisibility);
      void listenerPromise.then((l) => l.remove());
    };
  }, [user?.uid, dailySyncCode, state.todayStats, state.settings.dailyGoal, state.streakDays]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const startSession = useCallback(
    (config: SessionConfig) => {
      const exercises = buildSession(
        config,
        state.progress,
        state.recentExerciseIds,
        state.completedStaticIds,
      );
      setActiveSession({ config, exercises });
    },
    [state.progress, state.recentExerciseIds, state.completedStaticIds],
  );

  const handleExerciseResult = useCallback(
    (grammarId: string, exerciseId: string, isCorrect: boolean) => {
      setState((prev) => recordExerciseResult(prev, grammarId, exerciseId, isCorrect));
    },
    [],
  );

  const handleExportBackup = () => {
    const blob = new Blob([exportUserStateJson(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bunpou-trainer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (json: string) => {
    const imported = importUserStateJson(json);
    setState(imported);
  };

  const handleCheckUpdates = async (): Promise<string> => {
    if (!isNativeAndroid()) {
      return 'Im Browser aktualisiert sich die App automatisch über Vercel.';
    }
    dismissedApkSessionRef.current = null;
    const apk = await checkForApkUpdate({ force: true });
    if (apk) {
      setApkUpdate(apk);
      return `Neue APK verfügbar (${apk.latestVersion || 'Update'}).`;
    }
    const ota = await checkOtaUpdate();
    if (ota.status === 'ready') setOtaUpdate(ota);
    return ota.message;
  };

  const handleSignInEmail = async (email: string, pass: string, isRegister: boolean) => {
    if (isRegister) {
      await createUserWithEmailAndPassword(auth, email, pass);
    } else {
      await signInWithEmailAndPassword(auth, email, pass);
    }
  };

  const handleSignInGoogle = async () => {
    await signInWithGoogleUnified();
  };

  const handleSignOut = async () => {
    await signOutUnified();
  };

  const handleVocabLookup = useCallback((key: string) => {
    setState((prev) => ({
      ...prev,
      vocabKnowledge: recordVocabLookup(prev.vocabKnowledge, key),
    }));
  }, []);

  const handleVocabUnassisted = useCallback((keys: string[]) => {
    setState((prev) => ({
      ...prev,
      vocabKnowledge: recordVocabUnassistedExposure(prev.vocabKnowledge, keys),
    }));
  }, []);

  const handleToggleVocabKnown = useCallback((key: string, known: boolean) => {
    setState((prev) => ({
      ...prev,
      vocabKnowledge: setVocabKnownManual(prev.vocabKnowledge, key, known),
    }));
  }, []);

  const knownVocabCount = useMemo(
    () => countKnownVocab(state.vocabKnowledge),
    [state.vocabKnowledge],
  );

  const kanjiCtx = useMemo(
    () => ({
      knownKanjiSet,
      unknownKanjiMode: state.settings.unknownKanjiMode,
      forceRevealAll,
      vocabKnowledge: state.vocabKnowledge,
      onVocabLookup: handleVocabLookup,
      onToggleVocabKnown: handleToggleVocabKnown,
    }),
    [
      knownKanjiSet,
      state.settings.unknownKanjiMode,
      forceRevealAll,
      state.vocabKnowledge,
      handleVocabLookup,
      handleToggleVocabKnown,
    ],
  );

  return (
    <KnownKanjiContext.Provider value={kanjiCtx}>
      <div className="app-shell">
        <header className="app-header">
          <button
            type="button"
            className="brand-btn"
            onClick={() => {
              setActiveSession(null);
              setTab('home');
            }}
          >
            <span className="hanko-logo" aria-hidden="true">文</span>
            <span className="brand-name">Bunpou-Trainer</span>
          </button>

          <nav className="header-nav-desktop" aria-label="Hauptnavigation">
            <button
              type="button"
              className={`nav-item ${!activeSession && tab === 'home' ? 'active' : ''}`}
              onClick={() => {
                setActiveSession(null);
                setTab('home');
              }}
            >
              <Home size={17} /> Start
            </button>
            <button
              type="button"
              className={`nav-item ${!activeSession && tab === 'library' ? 'active' : ''}`}
              onClick={() => {
                setActiveSession(null);
                setTab('library');
              }}
            >
              <BookOpen size={17} /> Themen
            </button>
            <button
              type="button"
              className={`nav-item ${!activeSession && tab === 'vocab' ? 'active' : ''}`}
              onClick={() => {
                setActiveSession(null);
                setTab('vocab');
              }}
            >
              <Languages size={17} /> Vokabeln
            </button>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="pill-toggle"
              aria-pressed={forceRevealAll}
              onClick={() => setForceRevealAll((v) => !v)}
              title="Alle Furigana kurz einblenden"
            >
              あ {forceRevealAll ? 'Alle an' : 'Furigana'}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSettingsOpen(true)}
              aria-label="Einstellungen öffnen"
            >
              <Settings size={18} />
            </button>
          </div>
        </header>

        <main className="app-main">
          <UpdateBanner
            otaUpdate={otaUpdate}
            apkUpdate={apkUpdate}
            onDismissApk={() => {
              if (apkUpdate) dismissedApkSessionRef.current = apkUpdate.versionKey;
              setApkUpdate(null);
            }}
            onDismissOta={() => setOtaUpdate(null)}
          />

          {activeSession ? (
            <SessionView
              exercises={activeSession.exercises}
              progressMap={state.progress}
              seenIntroIds={state.seenIntroIds}
              onMarkIntroSeen={(grammarId) =>
                setState((prev) =>
                  prev.seenIntroIds.includes(grammarId)
                    ? prev
                    : { ...prev, seenIntroIds: [...prev.seenIntroIds, grammarId] },
                )
              }
              showFurigana={state.settings.furiganaEnabled}
              romajiEnabled={state.settings.romajiConverterEnabled}
              vocabHelpMode={state.settings.vocabHelpMode}
              vocabKnowledge={state.vocabKnowledge}
              ttsSpeed={state.settings.ttsSpeed}
              autoSpeak={state.settings.autoSpeak}
              onVocabLookup={handleVocabLookup}
              onVocabUnassisted={handleVocabUnassisted}
              onResult={handleExerciseResult}
              onOpenGrammar={setSelectedGrammar}
              onExit={() => setActiveSession(null)}
              onRestart={() => startSession(activeSession.config)}
            />
          ) : tab === 'home' ? (
            <HomeView
              state={state}
              onChangeLevel={(lvl) => updateSettings({ levelFilter: lvl })}
              onStartDaily={() =>
                startSession({
                  mode: 'daily',
                  levelFilter: state.settings.levelFilter,
                  count: state.settings.dailyGoal,
                })
              }
              onStartQuick5={() =>
                startSession({
                  mode: 'quick5',
                  levelFilter: state.settings.levelFilter,
                  count: 5,
                })
              }
              onStartWeak={() =>
                startSession({
                  mode: 'weak',
                  levelFilter: state.settings.levelFilter,
                  count: 8,
                })
              }
              onStartEndless={() =>
                startSession({
                  mode: 'endless',
                  levelFilter: state.settings.levelFilter,
                  count: state.settings.dailyGoal,
                })
              }
              onStartCategory={(categoryId) =>
                startSession({
                  mode: 'category',
                  levelFilter: state.settings.levelFilter,
                  categoryId,
                  count: 6,
                })
              }
            />
          ) : tab === 'library' ? (
            <LibraryView state={state} onSelectGrammar={setSelectedGrammar} />
          ) : (
            <VocabView
              vocabKnowledge={state.vocabKnowledge}
              showFurigana={state.settings.furiganaEnabled}
              ttsSpeed={state.settings.ttsSpeed}
              onToggleKnown={handleToggleVocabKnown}
              synced={!!user}
            />
          )}
        </main>

        {!activeSession && (
          <nav className="bottom-nav" aria-label="Navigation">
            <button
              type="button"
              className={`nav-item ${tab === 'home' ? 'active' : ''}`}
              onClick={() => setTab('home')}
            >
              <Home size={20} />
              <span>Start</span>
            </button>
            <button
              type="button"
              className={`nav-item ${tab === 'library' ? 'active' : ''}`}
              onClick={() => setTab('library')}
            >
              <BookOpen size={20} />
              <span>Themen</span>
            </button>
            <button
              type="button"
              className={`nav-item ${tab === 'vocab' ? 'active' : ''}`}
              onClick={() => setTab('vocab')}
            >
              <Languages size={20} />
              <span>Vokabeln</span>
            </button>
          </nav>
        )}

        <GrammarDetailDialog
          grammar={selectedGrammar}
          showFurigana={state.settings.furiganaEnabled}
          ttsSpeed={state.settings.ttsSpeed}
          onClose={() => setSelectedGrammar(null)}
          onPracticeTopic={(topicId) =>
            startSession({
              mode: 'topic',
              levelFilter: 'all',
              topicId,
              count: 4,
            })
          }
        />

        <SettingsDialog
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          settings={state.settings}
          onUpdateSettings={updateSettings}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onResetProgress={() => {
            if (window.confirm('Gesamten Lernfortschritt wirklich zurücksetzen?')) {
              setState(resetUserState());
              setSettingsOpen(false);
            }
          }}
          onCheckUpdates={handleCheckUpdates}
          user={user}
          knownKanjiCount={knownKanjiCache.kanji.length}
          knownVocabCount={knownVocabCount}
          knownKanjiUpdatedAt={knownKanjiCache.updatedAt}
          dailySyncCode={dailySyncCode}
          resetHour={resetHour}
          onChangeResetHour={(nextHour) => {
            const nowIso = new Date().toISOString();
            saveDailyResetHourLocal(nextHour, nowIso);
            setResetHour(nextHour);
            setState((prev) => {
              if (prev.todayStats.answered === 0) {
                return { ...prev, todayStats: { ...prev.todayStats, date: getTodayKey() } };
              }
              return prev;
            });
            if (user) {
              void pushResetHourToNihongo(user.uid, dailySyncCode, nextHour, nowIso);
            }
          }}
          onRotateDailySyncCode={async () => {
            if (!user) return;
            const nextCode = await rotateDailySyncCode(user.uid, dailySyncCode);
            setDailySyncCode(nextCode);
            await pushDailySyncNow(user.uid, nextCode, 'bunpou', {
              date: state.todayStats.date,
              answered: state.todayStats.answered,
              correct: state.todayStats.correct,
              goal: state.settings.dailyGoal,
              streakDays: state.streakDays,
            });
          }}
          onSignInEmail={handleSignInEmail}
          onSignInGoogle={handleSignInGoogle}
          onSignOut={handleSignOut}
        />
      </div>
    </KnownKanjiContext.Provider>
  );
}

export default App;
