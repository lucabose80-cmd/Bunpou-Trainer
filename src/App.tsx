import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  User,
} from 'firebase/auth';
import { BookOpen, BookText, Cloud, CloudOff, CloudUpload, Home, Languages, Settings } from 'lucide-react';
import { GrammarDetailDialog } from './components/GrammarDetailDialog';
import { CatchUpCard } from './components/CatchUpCard';
import { HomeView } from './components/HomeView';
import { KnownKanjiContext } from './components/JapaneseText';
import { LibraryView } from './components/LibraryView';
import { PracticeHubView, PracticeTab } from './components/PracticeHubView';
import { SessionView } from './components/SessionView';
import { SettingsDialog } from './components/SettingsDialog';
import { UpdateBanner } from './components/UpdateBanner';
import { VocabView } from './components/VocabView';
import { FormId } from './data/formLessons';
import { auth } from './firebase';
import { signInWithGoogleUnified, signOutUnified } from './utils/nativeAuth';
import { addReadTime } from './utils/readSpeed';
import {
  AppSettings,
  Exercise,
  GrammarPoint,
  GrammarProgress,
  SessionConfig,
  UserState,
} from './types/grammar';
import { ApkUpdateInfo, checkForApkUpdate } from './utils/apkUpdateCheck';
import {
  CloudSyncStatus,
  flushCloudStatePush,
  mergeOtherAppState,
  mergeUserStateWithRemote,
  scheduleCloudStatePush,
  subscribeCloudState,
} from './utils/cloudSync';
import { clearExamData } from './utils/examEngine';
import { triggerHaptic } from './utils/haptics';
import {
  KnownKanjiCache,
  loadCachedKnownKanji,
  subscribeKnownKanji,
} from './utils/knownKanjiSync';
import {
  mergeRemoteKnownVocab,
  scheduleKnownVocabSync,
  subscribeKnownVocab,
  subscribeOtherAppVocab,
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
import {
  buildCatchUpRound,
  describeCatchUpPending,
  getCatchUpPending,
  recordCatchUpGrammar,
} from './utils/catchUp';
import { countCatchUpAnswer, useCatchUp } from './utils/useCatchUp';
import { buildDailyExtras, DailyExtra } from './utils/dailyExtras';
import {
  buildSession,
  overrideResultAsCorrect,
  recordExerciseResult,
  recordFormAnswer,
  recordPracticeAnswer,
} from './utils/sessionEngine';
import {
  exportUserStateJson,
  importUserStateJson,
  loadUserState,
  resetUserState,
  restoreBackup,
  saveUserState,
} from './utils/storage';
import { getLearnedForms } from './utils/verbForms';
import { applyColorScheme, COLOR_SCHEME_STORAGE_KEY } from './utils/theme';
import {
  countKnownVocab,
  recordVocabLookup,
  recordVocabQuiz,
  recordVocabUnassistedExposure,
  setVocabKnownManual,
} from './utils/vocabKnowledge';

const CLOUD_STATUS_LABELS: Record<CloudSyncStatus, string> = {
  local: 'Lokal',
  syncing: 'Speichert',
  synced: 'Aktuell',
  offline: 'Offline',
};

const CLOUD_STATUS_ICONS: Record<CloudSyncStatus, typeof Cloud> = {
  local: Cloud,
  syncing: CloudUpload,
  synced: Cloud,
  offline: CloudOff,
};

type Tab = 'home' | 'practice' | 'library' | 'vocab';

export function App() {
  const [state, setState] = useState<UserState>(() => loadUserState());
  const [tab, setTab] = useState<Tab>('home');
  const [practiceTab, setPracticeTab] = useState<PracticeTab>('listening');
  const [activeSession, setActiveSession] = useState<{ id: number; config: SessionConfig; exercises: Exercise[]; extras: DailyExtra[] } | null>(null);
  const [selectedGrammar, setSelectedGrammar] = useState<GrammarPoint | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [otaUpdate, setOtaUpdate] = useState<OtaCheckResult | null>(null);
  const [apkUpdate, setApkUpdate] = useState<ApkUpdateInfo | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>('local');
  const [cloudReadyUid, setCloudReadyUid] = useState<string | null>(null);
  const [dailySyncCode, setDailySyncCode] = useState<string | null>(() => loadCachedSyncCode());
  const [resetHour, setResetHour] = useState<number>(() => loadDailyResetHour());
  const stateRef = useRef<UserState>(state);
  const userRef = useRef<User | null>(user);
  const dailySyncCodeRef = useRef<string | null>(dailySyncCode);
  const cloudReadyUidRef = useRef<string | null>(cloudReadyUid);
  stateRef.current = state;
  userRef.current = user;
  dailySyncCodeRef.current = dailySyncCode;
  cloudReadyUidRef.current = cloudReadyUid;

  // A new view starts at its top, not at the scroll position of the previous one.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab, activeSession?.id]);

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

  // After a reset the list counts again once the Kanji-Trainer has written it anew.
  const knownKanji = useMemo(
    () => ((knownKanjiCache.updatedAt ?? '') > (state.resetAt ?? '') || !state.resetAt ? knownKanjiCache.kanji : []),
    [knownKanjiCache, state.resetAt],
  );
  const knownKanjiSet = useMemo(() => new Set(knownKanji), [knownKanji]);

  // Reset here, on another device or in the other app: the saved exam belongs to the old progress.
  const lastResetRef = useRef(state.resetAt);
  useEffect(() => {
    if (lastResetRef.current === state.resetAt) return;
    lastResetRef.current = state.resetAt;
    clearExamData();
  }, [state.resetAt]);

  useEffect(() => {
    saveUserState(state);
    if (user?.uid) {
      scheduleCloudStatePush(user.uid, state, setCloudStatus);
    }
  }, [state, user?.uid]);

  useEffect(() => {
    const flushAll = () => {
      const uid = userRef.current?.uid ?? null;
      if (uid) {
        flushCloudStatePush(uid, stateRef.current, setCloudStatus);
        if (dailySyncCodeRef.current && cloudReadyUidRef.current === uid) {
          void pushDailySyncNow(uid, dailySyncCodeRef.current, 'bunpou', {
            date: stateRef.current.todayStats.date,
            answered: stateRef.current.todayStats.answered,
            correct: stateRef.current.todayStats.correct,
            goal: stateRef.current.settings.dailyGoal,
            streakDays: stateRef.current.streakDays,
          }).catch(() => undefined);
        }
      }
    };
    const onVis = () => {
      if (document.visibilityState === 'hidden') flushAll();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', flushAll);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', flushAll);
    };
  }, []);

  // Take over a new day while the app stays open or comes back to the front.
  useEffect(() => {
    const rollover = () => {
      if (document.visibilityState === 'visible') setState((prev) => normalizeRollover(prev));
    };
    document.addEventListener('visibilitychange', rollover);
    const timer = window.setInterval(rollover, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', rollover);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    applyColorScheme(state.settings.colorScheme);
  }, [state.settings.colorScheme]);

  // Firebase Auth & shared knownKanji, knownVocab & full cloud backup listeners
  useEffect(() => {
    void getRedirectResult(auth).catch(() => undefined);
    let unsubKanji: (() => void) | null = null;
    let unsubVocab: (() => void) | null = null;
    let unsubOtherVocab: (() => void) | null = null;
    let unsubCloud: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setCloudReadyUid(null);
      if (unsubKanji) {
        unsubKanji();
        unsubKanji = null;
      }
      if (unsubVocab) {
        unsubVocab();
        unsubVocab = null;
      }
      if (unsubOtherVocab) {
        unsubOtherVocab();
        unsubOtherVocab = null;
      }
      if (unsubCloud) {
        unsubCloud();
        unsubCloud = null;
      }
      if (nextUser) {
        unsubCloud = subscribeCloudState(
          nextUser.uid,
          (remote) => {
            setState((prev) => {
              const merged = mergeUserStateWithRemote(prev, remote);
              return merged === prev ? prev : normalizeRollover(merged);
            });
          },
          setCloudStatus,
          () => setCloudReadyUid(nextUser.uid),
        );
        unsubKanji = subscribeKnownKanji(nextUser.uid, (cache) => {
          setKnownKanjiCache(cache);
        });
        unsubVocab = subscribeKnownVocab(nextUser.uid, (payload) => {
          setState((prev) => {
            // Die Liste kennt keine Zeiten und könnte gelöschte Wörter zurückbringen.
            if (prev.resetAt) return prev;
            const vocabKnowledge = mergeRemoteKnownVocab(prev.vocabKnowledge, payload);
            return vocabKnowledge === prev.vocabKnowledge ? prev : { ...prev, vocabKnowledge };
          });
        });
        unsubOtherVocab = subscribeOtherAppVocab(nextUser.uid, (remote) => {
          setState((prev) => mergeOtherAppState(prev, remote));
        });
        void ensureDailySyncCode(nextUser.uid)
          .then((code) => setDailySyncCode(code))
          .catch((err) => console.warn('Daily sync code init deferred:', err));
      } else {
        setCloudStatus('local');
        setDailySyncCode(null);
      }
    });
    return () => {
      unsubAuth();
      if (unsubKanji) unsubKanji();
      if (unsubVocab) unsubVocab();
      if (unsubOtherVocab) unsubOtherVocab();
      if (unsubCloud) unsubCloud();
    };
  }, []);

  // Debounced sync of vocabKnowledge to users/{uid}/shared/knownVocab
  useEffect(() => {
    scheduleKnownVocabSync(cloudReadyUid, state.vocabKnowledge);
  }, [cloudReadyUid, state.vocabKnowledge]);
  // Debounced push of today's progress to dailySync/{syncCode} for Aufgabenliste
  useEffect(() => {
    scheduleDailySyncPush(cloudReadyUid, dailySyncCode, 'bunpou', {
      date: state.todayStats.date,
      answered: state.todayStats.answered,
      correct: state.todayStats.correct,
      goal: state.settings.dailyGoal,
      streakDays: state.streakDays,
    });
  }, [
    cloudReadyUid,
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

    return () => {
      active = false;
      void listenerPromise.then((l) => l.remove());
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const catchUp = useCatchUp(state.history, state.lastActiveDate, getTodayKey());
  const catchUpPending = useMemo(
    () => getCatchUpPending({ progress: state.progress, vocabKnowledge: state.vocabKnowledge }, catchUp.pause),
    [state.progress, state.vocabKnowledge, catchUp.pause],
  );
  const catchUpCount = catchUpPending.grammar.length + catchUpPending.vocab.length;

  const startSession = useCallback(
    (config: SessionConfig) => {
      if (config.catchUp) {
        const round = buildCatchUpRound(
          {
            progress: state.progress,
            vocabKnowledge: state.vocabKnowledge,
            completedStaticIds: state.completedStaticIds,
          },
          catchUp.pause,
        );
        setActiveSession({ id: Date.now(), config, ...round });
        return;
      }
      const learnedForms = getLearnedForms(state.seenIntroIds, state.progress);
      const exercises = buildSession(
        config,
        state.progress,
        state.recentExerciseIds,
        state.completedStaticIds,
        config.checkLevel ? undefined : learnedForms,
      );
      const extras =
        config.mode === 'daily' && !config.checkLevel
          ? buildDailyExtras({
              levelFilter: config.levelFilter,
              grammarProgress: state.progress,
              vocabKnowledge: state.vocabKnowledge,
              readingProgress: state.readingProgress ?? {},
              learnedForms,
            })
          : [];
      setActiveSession({ id: Date.now(), config, exercises, extras });
    },
    [
      state.progress,
      state.recentExerciseIds,
      state.completedStaticIds,
      state.vocabKnowledge,
      state.readingProgress,
      state.seenIntroIds,
      catchUp.pause,
    ],
  );

  const handleExerciseResult = useCallback(
    (grammarId: string, exerciseId: string, isCorrect: boolean) => {
      setState((prev) => recordExerciseResult(prev, grammarId, exerciseId, isCorrect));
    },
    [],
  );

  const handleMarkIntroSeen = useCallback((introId: string) => {
    setState((prev) =>
      prev.seenIntroIds.includes(introId)
        ? prev
        : { ...prev, seenIntroIds: [...prev.seenIntroIds, introId] },
    );
  }, []);

  const handleOverrideCorrect = useCallback(
    (grammarId: string, before: GrammarProgress | null) => {
      setState((prev) => overrideResultAsCorrect(prev, grammarId, before));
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
    setState((prev) => restoreBackup(prev, imported));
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

  const handleVocabQuiz = useCallback((key: string, isCorrect: boolean, written: boolean) => {
    setState((prev) => ({
      ...prev,
      vocabKnowledge: recordVocabQuiz(prev.vocabKnowledge, key, isCorrect, written),
    }));
  }, []);

  const handleReadTime = useCallback((id: string, sec: number) => {
    setState((prev) => {
      const existing = prev.readingProgress?.[id];
      if (!existing) return prev;
      return {
        ...prev,
        readingProgress: { ...prev.readingProgress, [id]: { ...existing, readTimes: addReadTime(existing.readTimes, sec) } },
        updatedAt: new Date().toISOString(),
      };
    });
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

  const handlePracticeAnswer = useCallback((ok: boolean) => {
    setState((prev) => recordPracticeAnswer(prev, ok));
  }, []);

  const handleFormAnswer = useCallback((form: FormId, ok: boolean) => {
    setState((prev) => recordFormAnswer(prev, form, ok));
  }, []);

  const handleCompletePractice = useCallback((key: string, score: number, total: number) => {
    // Generated texts have a one-time id; storing each would grow the synced state forever.
    if (/^(listen:)?gen-/.test(key)) return;
    setState((prev) => {
      const existing = prev.readingProgress?.[key];
      const bestScore = Math.max(existing?.bestScore ?? 0, score);
      const passed = Boolean(existing?.passed || score / Math.max(1, total) >= 0.66);
      return {
        ...prev,
        readingProgress: {
          ...(prev.readingProgress ?? {}),
          [key]: { ...existing, bestScore, total, passed, completedAt: new Date().toISOString() },
        },
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const knownVocabCount = useMemo(
    () => countKnownVocab(state.vocabKnowledge),
    [state.vocabKnowledge],
  );

  const kanjiCtx = useMemo(
    () => ({
      knownKanjiSet,
      unknownKanjiMode: 'hiragana' as const,
      vocabKnowledge: state.vocabKnowledge,
      onVocabLookup: handleVocabLookup,
      onToggleVocabKnown: handleToggleVocabKnown,
    }),
    [
      knownKanjiSet,
      state.vocabKnowledge,
      handleVocabLookup,
      handleToggleVocabKnown,
    ],
  );

  const CloudStatusIcon = CLOUD_STATUS_ICONS[cloudStatus];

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
              className={`nav-item ${!activeSession && tab === 'practice' ? 'active' : ''}`}
              onClick={() => {
                setActiveSession(null);
                setPracticeTab('listening');
                setTab('practice');
              }}
            >
              <BookText size={17} /> Üben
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
              className="sync-pill header-sync"
              data-status={cloudStatus}
              onClick={() => setSettingsOpen(true)}
              title={`Cloud-Sync: ${CLOUD_STATUS_LABELS[cloudStatus]}`}
              aria-label={`Cloud-Sync: ${CLOUD_STATUS_LABELS[cloudStatus]}`}
            >
              <CloudStatusIcon size={15} />
              <span className="header-sync-label">{CLOUD_STATUS_LABELS[cloudStatus]}</span>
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
              key={activeSession.id}
              exercises={activeSession.exercises}
              extras={activeSession.extras}
              onPracticeAnswer={(ok) => {
                triggerHaptic(ok ? 'success' : 'error', state.settings.hapticsEnabled);
                handlePracticeAnswer(ok);
                if (activeSession.config.catchUp) catchUp.update(countCatchUpAnswer(ok));
              }}
              onFormAnswer={handleFormAnswer}
              onCompletePractice={handleCompletePractice}
              onReadTime={handleReadTime}
              progressMap={state.progress}
              seenIntroIds={state.seenIntroIds}
              onMarkIntroSeen={handleMarkIntroSeen}
              romajiEnabled={state.settings.romajiConverterEnabled}
              vocabHelpMode={state.settings.vocabHelpMode}
              vocabKnowledge={state.vocabKnowledge}
              ttsSpeed={state.settings.ttsSpeed}
              autoSpeak={state.settings.autoSpeak}
              onVocabLookup={handleVocabLookup}
              onVocabQuiz={handleVocabQuiz}
              onVocabUnassisted={handleVocabUnassisted}
              onResult={(grammarId, exerciseId, ok) => {
                triggerHaptic(ok ? 'success' : 'error', state.settings.hapticsEnabled);
                if (activeSession.config.catchUp) {
                  catchUp.update(countCatchUpAnswer(ok));
                  setState((prev) => recordCatchUpGrammar(prev, grammarId, exerciseId, ok));
                } else {
                  handleExerciseResult(grammarId, exerciseId, ok);
                }
              }}
              onOverrideCorrect={(grammarId, before) => {
                handleOverrideCorrect(grammarId, before);
                if (activeSession.config.catchUp) catchUp.update((tally) => ({ ...tally, kept: tally.kept + 1 }));
              }}
              onOpenGrammar={setSelectedGrammar}
              onExit={() => setActiveSession(null)}
              onRestart={() => startSession(activeSession.config)}
              levelCheckLevel={activeSession.config.checkLevel}
              catchUpPending={activeSession.config.catchUp ? catchUpCount : undefined}
              onPassLevelCheck={(lvl) =>
                setState((prev) =>
                  (prev.passedChecks ?? []).includes(lvl)
                    ? prev
                    : { ...prev, passedChecks: [...(prev.passedChecks ?? []), lvl], updatedAt: new Date().toISOString() },
                )
              }
            />
          ) : tab === 'home' ? (
            <HomeView
              state={state}
              catchUpCard={
                <CatchUpCard
                  catchUp={catchUp}
                  pendingText={describeCatchUpPending(catchUpPending)}
                  pendingCount={catchUpCount}
                  onStart={() => startSession({ mode: 'daily', levelFilter: 'all', catchUp: true })}
                />
              }
              knownKanji={knownKanjiSet}
              onOpenExam={() => {
                setPracticeTab('exam');
                setTab('practice');
              }}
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
              onStartLevelCheck={(lvl) =>
                startSession({
                  mode: 'daily',
                  levelFilter: lvl,
                  count: 15,
                  checkLevel: lvl,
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
          ) : tab === 'practice' ? (
            <PracticeHubView
              initialTab={practiceTab}
              defaultLevel={state.settings.levelFilter}
              readingProgress={state.readingProgress ?? {}}
              knownKanji={knownKanjiSet}
              vocabKnowledge={state.vocabKnowledge}
              grammarProgress={state.progress}
              seenIntroIds={state.seenIntroIds}
              onMarkIntroSeen={handleMarkIntroSeen}
              ttsSpeed={state.settings.ttsSpeed}
              hapticsEnabled={state.settings.hapticsEnabled}
              romajiEnabled={state.settings.romajiConverterEnabled}
              onRecordAnswer={handlePracticeAnswer}
              onFormAnswer={handleFormAnswer}
              onCompletePassage={handleCompletePractice}
              onReadTime={handleReadTime}
              onCompleteListening={(key, ok) => handleCompletePractice(key, ok ? 1 : 0, 1)}
              onVocabUnassisted={handleVocabUnassisted}
              onVocabLookup={handleVocabLookup}
            />
          ) : tab === 'library' ? (
            <LibraryView state={state} ttsSpeed={state.settings.ttsSpeed} onSelectGrammar={setSelectedGrammar} />
          ) : (
            <VocabView
              vocabKnowledge={state.vocabKnowledge}
              ttsSpeed={state.settings.ttsSpeed}
              onToggleKnown={handleToggleVocabKnown}
              synced={!!user}
              hapticsEnabled={state.settings.hapticsEnabled}
              romajiEnabled={state.settings.romajiConverterEnabled}
              onVocabQuiz={handleVocabQuiz}
              onRecordAnswer={handlePracticeAnswer}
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
              className={`nav-item ${tab === 'practice' ? 'active' : ''}`}
              onClick={() => {
                setPracticeTab('listening');
                setTab('practice');
              }}
            >
              <BookText size={20} />
              <span>Üben</span>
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
            setState((prev) => resetUserState(prev));
            setActiveSession(null);
            setTab('home');
            setSettingsOpen(false);
          }}
          onCheckUpdates={handleCheckUpdates}
          user={user}
          knownKanjiCount={knownKanji.length}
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
