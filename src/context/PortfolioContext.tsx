import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  DEFAULT_PORTFOLIO_CONFIG,
  PortfolioConfig,
  ProjectItem,
  ProjectScreenshot,
  TimelineEntry,
} from '../data/portfolioConfig';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  compressImageToDataUrl,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';

const STORAGE_KEY = 'it_specialist_portfolio_config_v1';
const SETTINGS_COLLECTION = 'portfolio_settings';
const SETTINGS_DOC_ID = 'main';
const MEDIA_COLLECTION = 'portfolio_media';
const MEDIA_PREFIX = 'media:';

interface PortfolioContextValue {
  config: PortfolioConfig;
  updateConfig: (updater: (prev: PortfolioConfig) => PortfolioConfig) => void;
  resetConfig: () => void;
  addProjectScreenshot: (projectId: string, screenshot: ProjectScreenshot) => void;
  uploadProjectScreenshotFile: (projectId: string, file: File, caption: string) => Promise<void>;
  removeProjectScreenshot: (projectId: string, screenshotId: string) => void;
  updateProject: (project: ProjectItem) => void;
  addProject: (project: ProjectItem) => void;
  removeProject: (projectId: string) => void;
  removeTool: (categoryId: string, itemId: string) => void;
  addTimelineEntry: (entry: TimelineEntry) => void;
  removeTimelineEntry: (id: string) => void;
  updatePortraitUrl: (url: string) => void;
  uploadPortraitFile: (file: File) => Promise<void>;
  removePortraitUrl: () => void;
  isEditorOpen: boolean;
  setIsEditorOpen: (open: boolean) => void;
  openEditor: () => void;
  isDeployGuideOpen: boolean;
  setIsDeployGuideOpen: (open: boolean) => void;
  isAdminUnlocked: boolean;
  hasPasswordSession: boolean;
  isCloudAdmin: boolean;
  firebaseUser: User | null;
  signInWithGoogleAdmin: () => Promise<void>;
  signOutGoogleAdmin: () => Promise<void>;
  isAuthModalOpen: boolean;
  authPromptReason: string;
  openAuthGate: (reason?: string, onUnlocked?: () => void) => void;
  closeAuthGate: () => void;
  completePasswordGate: (token: string) => boolean;
  finishCloudAuthStep: () => void;
  lockAdmin: () => Promise<void>;
  requireAuth: (action: () => void, reason?: string) => void;
  cloudError: string | null;
  clearCloudError: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function normalizeLoadedConfig(parsed: Partial<PortfolioConfig>): PortfolioConfig {
  const savedBrandMark = parsed.identity?.brandMark;
  const savedFullName = parsed.identity?.fullName;
  return {
    ...DEFAULT_PORTFOLIO_CONFIG,
    ...parsed,
    identity: {
      ...DEFAULT_PORTFOLIO_CONFIG.identity,
      ...(parsed.identity || {}),
      brandMark:
        !savedBrandMark || savedBrandMark === 'IT Systems & Infrastructure'
          ? DEFAULT_PORTFOLIO_CONFIG.identity.brandMark
          : savedBrandMark,
      fullName:
        !savedFullName || savedFullName === 'Portfolio Owner'
          ? DEFAULT_PORTFOLIO_CONFIG.identity.fullName
          : savedFullName,
    },
    contact: {
      ...DEFAULT_PORTFOLIO_CONFIG.contact,
      ...(parsed.contact || {}),
    },
    journey: {
      ...DEFAULT_PORTFOLIO_CONFIG.journey,
      ...(parsed.journey || {}),
    },
  };
}

function buildFirestorePayload(config: PortfolioConfig, ownerUid: string) {
  const lines = config.identity.heroHeadlineLines;
  const heroHeadlineLines: [string, string, string] = [
    String(lines[0] || '').slice(0, 60),
    String(lines[1] || '').slice(0, 60),
    String(lines[2] || '').slice(0, 60),
  ];

  const portraitUrl =
    config.identity.portraitUrl.startsWith('data:')
      ? ''
      : String(config.identity.portraitUrl || '').slice(0, 2048);

  return {
    identity: {
      brandMark: String(config.identity.brandMark || '').slice(0, 120),
      fullName: String(config.identity.fullName || '').slice(0, 120),
      title: String(config.identity.title || '').slice(0, 160),
      tagline: String(config.identity.tagline || '').slice(0, 300),
      alternativeHeadline: String(config.identity.alternativeHeadline || '').slice(0, 300),
      heroHeadlineLines,
      heroIntro: String(config.identity.heroIntro || '').slice(0, 1500),
      professionalIntro: String(config.identity.professionalIntro || '').slice(0, 2500),
      aboutTitle: String(config.identity.aboutTitle || '').slice(0, 200),
      aboutParagraphs: (config.identity.aboutParagraphs || [])
        .slice(0, 12)
        .map((p) => String(p).slice(0, 2000)),
      portraitUrl,
      portraitIsPlaceholder: Boolean(config.identity.portraitIsPlaceholder),
    },
    contact: {
      headline: String(config.contact.headline || '').slice(0, 200),
      supportingText: String(config.contact.supportingText || '').slice(0, 1000),
      email: String(config.contact.email || '').slice(0, 254),
      links: (config.contact.links || []).slice(0, 20).map((link) => ({
        id: String(link.id || '').slice(0, 128),
        label: String(link.label || '').slice(0, 80),
        platform: link.platform,
        value: String(link.value || '').slice(0, 200),
        href: String(link.href || '').slice(0, 500),
      })),
    },
    tools: (config.tools || []).slice(0, 20),
    projects: (config.projects || []).slice(0, 50).map((proj) => ({
      ...proj,
      screenshots: (proj.screenshots || []).map((s) => ({
        id: String(s.id || '').slice(0, 128),
        url: s.url.startsWith('data:') ? '' : String(s.url || '').slice(0, 2048),
        caption: String(s.caption || '').slice(0, 300),
      })),
    })),
    journey: {
      visibleWhenEmpty: Boolean(config.journey.visibleWhenEmpty),
      entries: (config.journey.entries || []).slice(0, 50),
    },
    ownerUid,
    updatedAt: serverTimestamp(),
  };
}

function collectMediaIds(config: PortfolioConfig): string[] {
  const ids = new Set<string>();
  if (config.identity.portraitUrl.startsWith(MEDIA_PREFIX)) {
    const id = config.identity.portraitUrl.slice(MEDIA_PREFIX.length);
    if (id) ids.add(id);
  }
  for (const project of config.projects) {
    for (const shot of project.screenshots) {
      if (shot.url.startsWith(MEDIA_PREFIX)) {
        const id = shot.url.slice(MEDIA_PREFIX.length);
        if (id) ids.add(id);
      }
    }
  }
  return Array.from(ids);
}

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rawConfig, setRawConfig] = useState<PortfolioConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return normalizeLoadedConfig(JSON.parse(saved) as Partial<PortfolioConfig>);
      }
    } catch {
      // Fallback to default
    }
    return DEFAULT_PORTFOLIO_CONFIG;
  });

  const [mediaMap, setMediaMap] = useState<Record<string, string>>({});
  const fetchingMediaIdsRef = useRef<Set<string>>(new Set());

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isDeployGuideOpen, setIsDeployGuideOpen] = useState(false);

  // Password session token kept strictly in React memory
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState('');
  const [cloudError, setCloudError] = useState<string | null>(null);

  const pendingActionRef = useRef<(() => void) | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const isDirtyRef = useRef(false);
  const latestRawConfigRef = useRef<PortfolioConfig>(rawConfig);
  latestRawConfigRef.current = rawConfig;

  const isCloudAdmin = Boolean(
    firebaseUser && firebaseUser.emailVerified && firebaseUser.email === ADMIN_EMAIL
  );
  const hasPasswordSession = Boolean(authToken);
  const isAdminUnlocked = hasPasswordSession && isCloudAdmin;

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });
    return () => unsub();
  }, []);

  // Subscribe to shared Firestore portfolio_settings/main for all visitors
  useEffect(() => {
    const settingsRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
    const unsub = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (!snapshot.exists()) return;
        if (isDirtyRef.current || snapshot.metadata.hasPendingWrites) return;
        const data = snapshot.data() as Partial<PortfolioConfig>;
        const normalized = normalizeLoadedConfig(data);
        setRawConfig(normalized);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        } catch {
          // Ignore quota issues
        }
      },
      (error) => {
        handleFirestoreError(
          error,
          OperationType.GET,
          `${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`
        );
      }
    );
    return () => unsub();
  }, []);

  // Resolve any media:<id> references from portfolio_media/{id}
  useEffect(() => {
    const mediaIds = collectMediaIds(rawConfig);
    for (const mediaId of mediaIds) {
      if (mediaMap[mediaId] || fetchingMediaIdsRef.current.has(mediaId)) continue;
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(mediaId)) continue;

      fetchingMediaIdsRef.current.add(mediaId);
      const mediaRef = doc(db, MEDIA_COLLECTION, mediaId);
      getDoc(mediaRef)
        .then((snap) => {
          if (snap.exists()) {
            const data = snap.data() as { dataUrl?: unknown };
            if (typeof data.dataUrl === 'string') {
              setMediaMap((prev) => ({ ...prev, [mediaId]: data.dataUrl as string }));
            }
          }
        })
        .catch((error) => {
          handleFirestoreError(error, OperationType.GET, `${MEDIA_COLLECTION}/${mediaId}`);
        })
        .finally(() => {
          fetchingMediaIdsRef.current.delete(mediaId);
        });
    }
  }, [rawConfig, mediaMap]);

  // Persist local cache copy
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rawConfig));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [rawConfig]);

  const persistConfigToFirestore = useCallback(
    async (nextConfig: PortfolioConfig) => {
      if (!firebaseUser || !isCloudAdmin) return;
      const path = `${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`;
      try {
        setCloudError(null);
        const payload = buildFirestorePayload(nextConfig, firebaseUser.uid);
        await setDoc(doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID), payload);
      } catch (error) {
        setCloudError('Failed to save changes to cloud database. Please verify your admin session.');
        handleFirestoreError(error, OperationType.WRITE, path);
      } finally {
        isDirtyRef.current = false;
      }
    },
    [firebaseUser, isCloudAdmin]
  );

  const scheduleCloudSave = useCallback(
    (nextConfig: PortfolioConfig, immediate = false) => {
      if (!firebaseUser || !isCloudAdmin) return;
      isDirtyRef.current = true;
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (immediate) {
        void persistConfigToFirestore(nextConfig);
      } else {
        saveTimerRef.current = window.setTimeout(() => {
          saveTimerRef.current = null;
          void persistConfigToFirestore(latestRawConfigRef.current);
        }, 550);
      }
    },
    [firebaseUser, isCloudAdmin, persistConfigToFirestore]
  );

  const deleteMediaDocIfReferenced = useCallback(
    async (url: string) => {
      if (!url.startsWith(MEDIA_PREFIX) || !isCloudAdmin) return;
      const mediaId = url.slice(MEDIA_PREFIX.length);
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(mediaId)) return;
      try {
        await deleteDoc(doc(db, MEDIA_COLLECTION, mediaId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${MEDIA_COLLECTION}/${mediaId}`);
      }
    },
    [isCloudAdmin]
  );

  const openAuthGate = useCallback((reason?: string, onUnlocked?: () => void) => {
    setAuthPromptReason(
      reason || 'Enter your admin password to customize content or change photos.'
    );
    pendingActionRef.current = onUnlocked || null;
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthGate = useCallback(() => {
    setIsAuthModalOpen(false);
    setAuthPromptReason('');
    pendingActionRef.current = null;
  }, []);

  const finishCloudAuthStep = useCallback(() => {
    setIsAuthModalOpen(false);
    setAuthPromptReason('');
    const pending = pendingActionRef.current;
    pendingActionRef.current = null;
    if (pending) {
      pending();
    }
  }, []);

  const completePasswordGate = useCallback(
    (token: string): boolean => {
      setAuthToken(token);
      if (isCloudAdmin) {
        finishCloudAuthStep();
        return true;
      }
      return false;
    },
    [isCloudAdmin, finishCloudAuthStep]
  );

  const signInWithGoogleAdmin = useCallback(async () => {
    googleProvider.setCustomParameters({
      login_hint: ADMIN_EMAIL,
      prompt: 'select_account',
    });
    const cred = await signInWithPopup(auth, googleProvider);
    if (!cred.user.emailVerified || cred.user.email !== ADMIN_EMAIL) {
      await signOut(auth);
      throw new Error(
        `Signed in as ${cred.user.email || 'unknown account'}. Please sign in with ${ADMIN_EMAIL}.`
      );
    }
  }, []);

  const signOutGoogleAdmin = useCallback(async () => {
    await signOut(auth);
  }, []);

  const lockAdmin = useCallback(async () => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
      if (isDirtyRef.current) {
        await persistConfigToFirestore(latestRawConfigRef.current);
      }
    }

    const token = authToken;
    setAuthToken(null);
    setIsEditorOpen(false);
    pendingActionRef.current = null;
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } catch {
        // Ignore network errors during lock
      }
    }
  }, [authToken, persistConfigToFirestore]);

  const requireAuth = useCallback(
    (action: () => void, reason?: string) => {
      if (authToken && isCloudAdmin) {
        action();
      } else {
        openAuthGate(reason, action);
      }
    },
    [authToken, isCloudAdmin, openAuthGate]
  );

  const openEditor = useCallback(() => {
    requireAuth(
      () => setIsEditorOpen(true),
      'Enter your admin password and verify your owner account to customize portfolio content.'
    );
  }, [requireAuth]);

  const updateConfig = useCallback(
    (updater: (prev: PortfolioConfig) => PortfolioConfig) => {
      if (!authToken || !isCloudAdmin) return;
      setRawConfig((prev) => {
        const next = updater(prev);
        scheduleCloudSave(next);
        return next;
      });
    },
    [authToken, isCloudAdmin, scheduleCloudSave]
  );

  const resetConfig = useCallback(() => {
    if (!authToken || !isCloudAdmin) return;
    setRawConfig(DEFAULT_PORTFOLIO_CONFIG);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    scheduleCloudSave(DEFAULT_PORTFOLIO_CONFIG, true);
  }, [authToken, isCloudAdmin, scheduleCloudSave]);

  const addProjectScreenshot = useCallback(
    (projectId: string, screenshot: ProjectScreenshot) => {
      if (!authToken || !isCloudAdmin) return;
      setRawConfig((prev) => {
        const next: PortfolioConfig = {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  isPlaceholder: false,
                  screenshots: [...p.screenshots, screenshot],
                }
              : p
          ),
        };
        scheduleCloudSave(next, true);
        return next;
      });
    },
    [authToken, isCloudAdmin, scheduleCloudSave]
  );

  const uploadProjectScreenshotFile = useCallback(
    async (projectId: string, file: File, caption: string) => {
      if (!authToken || !isCloudAdmin || !firebaseUser) return;
      const { dataUrl, mimeType } = await compressImageToDataUrl(file);
      const mediaId = `ss_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const mediaPath = `${MEDIA_COLLECTION}/${mediaId}`;
      try {
        await setDoc(doc(db, MEDIA_COLLECTION, mediaId), {
          id: mediaId,
          kind: 'screenshot',
          dataUrl,
          mimeType,
          ownerUid: firebaseUser.uid,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, mediaPath);
      }

      setMediaMap((prev) => ({ ...prev, [mediaId]: dataUrl }));
      addProjectScreenshot(projectId, {
        id: mediaId,
        url: `${MEDIA_PREFIX}${mediaId}`,
        caption: caption.trim() || file.name,
      });
    },
    [authToken, isCloudAdmin, firebaseUser, addProjectScreenshot]
  );

  const removeProjectScreenshot = useCallback(
    (projectId: string, screenshotId: string) => {
      if (!authToken || !isCloudAdmin) return;
      setRawConfig((prev) => {
        const targetProj = prev.projects.find((p) => p.id === projectId);
        const targetShot = targetProj?.screenshots.find((s) => s.id === screenshotId);
        if (targetShot) {
          void deleteMediaDocIfReferenced(targetShot.url);
        }
        const next: PortfolioConfig = {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  screenshots: p.screenshots.filter((s) => s.id !== screenshotId),
                }
              : p
          ),
        };
        scheduleCloudSave(next, true);
        return next;
      });
    },
    [authToken, isCloudAdmin, deleteMediaDocIfReferenced, scheduleCloudSave]
  );

  const updateProject = useCallback(
    (updated: ProjectItem) => {
      if (!authToken || !isCloudAdmin) return;
      setRawConfig((prev) => {
        // Preserve media:<id> references if screenshots weren't replaced
        const existingProj = prev.projects.find((p) => p.id === updated.id);
        const preservedScreenshots = updated.screenshots.map((s) => {
          const orig = existingProj?.screenshots.find((os) => os.id === s.id);
          if (orig && orig.url.startsWith(MEDIA_PREFIX)) {
            return { ...s, url: orig.url };
          }
          return s;
        });
        const next: PortfolioConfig = {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === updated.id ? { ...updated, screenshots: preservedScreenshots } : p
          ),
        };
        scheduleCloudSave(next, true);
        return next;
      });
    },
    [authToken, isCloudAdmin, scheduleCloudSave]
  );

  const addProject = useCallback(
    (project: ProjectItem) => {
      if (!authToken || !isCloudAdmin) return;
      setRawConfig((prev) => {
        const next: PortfolioConfig = {
          ...prev,
          projects: [project, ...prev.projects],
        };
        scheduleCloudSave(next, true);
        return next;
      });
    },
    [authToken, isCloudAdmin, scheduleCloudSave]
  );

  const removeProject = useCallback(
    (projectId: string) => {
      if (!authToken || !isCloudAdmin) return;
      setRawConfig((prev) => {
        const target = prev.projects.find((p) => p.id === projectId);
        if (target) {
          for (const shot of target.screenshots) {
            void deleteMediaDocIfReferenced(shot.url);
          }
        }
        const next: PortfolioConfig = {
          ...prev,
          projects: prev.projects.filter((p) => p.id !== projectId),
        };
        scheduleCloudSave(next, true);
        return next;
      });
    },
    [authToken, isCloudAdmin, deleteMediaDocIfReferenced, scheduleCloudSave]
  );

  const removeTool = useCallback(
    (categoryId: string, itemId: string) => {
      if (!authToken || !isCloudAdmin) return;
      setRawConfig((prev) => {
        const next: PortfolioConfig = {
          ...prev,
          tools: prev.tools.map((cat) =>
            cat.id === categoryId
              ? { ...cat, items: cat.items.filter((item) => item.id !== itemId) }
              : cat
          ),
        };
        scheduleCloudSave(next, true);
        return next;
      });
    },
    [authToken, isCloudAdmin, scheduleCloudSave]
  );

  const addTimelineEntry = useCallback(
    (entry: TimelineEntry) => {
      if (!authToken || !isCloudAdmin) return;
      setRawConfig((prev) => {
        const next: PortfolioConfig = {
          ...prev,
          journey: {
            ...prev.journey,
            entries: [...prev.journey.entries, entry],
          },
        };
        scheduleCloudSave(next, true);
        return next;
      });
    },
    [authToken, isCloudAdmin, scheduleCloudSave]
  );

  const removeTimelineEntry = useCallback(
    (id: string) => {
      if (!authToken || !isCloudAdmin) return;
      setRawConfig((prev) => {
        const next: PortfolioConfig = {
          ...prev,
          journey: {
            ...prev.journey,
            entries: prev.journey.entries.filter((e) => e.id !== id),
          },
        };
        scheduleCloudSave(next, true);
        return next;
      });
    },
    [authToken, isCloudAdmin, scheduleCloudSave]
  );

  const updatePortraitUrl = useCallback(
    (url: string) => {
      if (!authToken || !isCloudAdmin) return;
      setRawConfig((prev) => {
        const next: PortfolioConfig = {
          ...prev,
          identity: {
            ...prev.identity,
            portraitUrl: url,
            portraitIsPlaceholder: false,
          },
        };
        scheduleCloudSave(next, true);
        return next;
      });
    },
    [authToken, isCloudAdmin, scheduleCloudSave]
  );

  const uploadPortraitFile = useCallback(
    async (file: File) => {
      if (!authToken || !isCloudAdmin || !firebaseUser) return;
      const { dataUrl, mimeType } = await compressImageToDataUrl(file);
      const mediaId = `portrait_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const mediaPath = `${MEDIA_COLLECTION}/${mediaId}`;
      try {
        await setDoc(doc(db, MEDIA_COLLECTION, mediaId), {
          id: mediaId,
          kind: 'portrait',
          dataUrl,
          mimeType,
          ownerUid: firebaseUser.uid,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, mediaPath);
      }

      setMediaMap((prev) => ({ ...prev, [mediaId]: dataUrl }));
      setRawConfig((prev) => {
        void deleteMediaDocIfReferenced(prev.identity.portraitUrl);
        const next: PortfolioConfig = {
          ...prev,
          identity: {
            ...prev.identity,
            portraitUrl: `${MEDIA_PREFIX}${mediaId}`,
            portraitIsPlaceholder: false,
          },
        };
        scheduleCloudSave(next, true);
        return next;
      });
    },
    [authToken, isCloudAdmin, firebaseUser, deleteMediaDocIfReferenced, scheduleCloudSave]
  );

  const removePortraitUrl = useCallback(() => {
    if (!authToken || !isCloudAdmin) return;
    setRawConfig((prev) => {
      void deleteMediaDocIfReferenced(prev.identity.portraitUrl);
      const next: PortfolioConfig = {
        ...prev,
        identity: {
          ...prev.identity,
          portraitUrl: '',
          portraitIsPlaceholder: true,
        },
      };
      scheduleCloudSave(next, true);
      return next;
    });
  }, [authToken, isCloudAdmin, deleteMediaDocIfReferenced, scheduleCloudSave]);

  const resolvedConfig = useMemo<PortfolioConfig>(() => {
    const resolveUrl = (url: string) => {
      if (url.startsWith(MEDIA_PREFIX)) {
        const mediaId = url.slice(MEDIA_PREFIX.length);
        return mediaMap[mediaId] || '';
      }
      return url;
    };

    return {
      ...rawConfig,
      identity: {
        ...rawConfig.identity,
        portraitUrl: resolveUrl(rawConfig.identity.portraitUrl),
      },
      projects: rawConfig.projects.map((p) => ({
        ...p,
        screenshots: p.screenshots.map((s) => ({
          ...s,
          url: resolveUrl(s.url),
        })),
      })),
    };
  }, [rawConfig, mediaMap]);

  return (
    <PortfolioContext.Provider
      value={{
        config: resolvedConfig,
        updateConfig,
        resetConfig,
        addProjectScreenshot,
        uploadProjectScreenshotFile,
        removeProjectScreenshot,
        updateProject,
        addProject,
        removeProject,
        removeTool,
        addTimelineEntry,
        removeTimelineEntry,
        updatePortraitUrl,
        uploadPortraitFile,
        removePortraitUrl,
        isEditorOpen,
        setIsEditorOpen,
        openEditor,
        isDeployGuideOpen,
        setIsDeployGuideOpen,
        isAdminUnlocked,
        hasPasswordSession,
        isCloudAdmin,
        firebaseUser,
        signInWithGoogleAdmin,
        signOutGoogleAdmin,
        isAuthModalOpen,
        authPromptReason,
        openAuthGate,
        closeAuthGate,
        completePasswordGate,
        finishCloudAuthStep,
        lockAdmin,
        requireAuth,
        cloudError,
        clearCloudError: () => setCloudError(null),
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within PortfolioProvider');
  }
  return ctx;
}
