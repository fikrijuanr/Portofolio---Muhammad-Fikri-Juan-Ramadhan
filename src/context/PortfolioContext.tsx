import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_PORTFOLIO_CONFIG,
  PortfolioConfig,
  ProjectItem,
  ProjectScreenshot,
  TimelineEntry,
} from '../data/portfolioConfig';

const STORAGE_KEY = 'it_specialist_portfolio_config_v1';

interface PortfolioContextValue {
  config: PortfolioConfig;
  updateConfig: (updater: (prev: PortfolioConfig) => PortfolioConfig) => void;
  resetConfig: () => void;
  addProjectScreenshot: (projectId: string, screenshot: ProjectScreenshot) => void;
  removeProjectScreenshot: (projectId: string, screenshotId: string) => void;
  updateProject: (project: ProjectItem) => void;
  addProject: (project: ProjectItem) => void;
  removeProject: (projectId: string) => void;
  removeTool: (categoryId: string, itemId: string) => void;
  addTimelineEntry: (entry: TimelineEntry) => void;
  removeTimelineEntry: (id: string) => void;
  updatePortraitUrl: (url: string) => void;
  removePortraitUrl: () => void;
  isEditorOpen: boolean;
  setIsEditorOpen: (open: boolean) => void;
  openEditor: () => void;
  isDeployGuideOpen: boolean;
  setIsDeployGuideOpen: (open: boolean) => void;
  isAdminUnlocked: boolean;
  isAuthModalOpen: boolean;
  authPromptReason: string;
  openAuthGate: (reason?: string, onUnlocked?: () => void) => void;
  closeAuthGate: () => void;
  completeAuth: (token: string) => void;
  lockAdmin: () => Promise<void>;
  requireAuth: (action: () => void, reason?: string) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<PortfolioConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PortfolioConfig>;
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
    } catch {
      // Fallback to default if storage is unavailable or corrupted
    }
    return DEFAULT_PORTFOLIO_CONFIG;
  });

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isDeployGuideOpen, setIsDeployGuideOpen] = useState(false);

  // Admin session Bearer token kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState('');
  const pendingActionRef = useRef<(() => void) | null>(null);

  const isAdminUnlocked = Boolean(authToken);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [config]);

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

  const completeAuth = useCallback((token: string) => {
    setAuthToken(token);
    setIsAuthModalOpen(false);
    setAuthPromptReason('');
    const pending = pendingActionRef.current;
    pendingActionRef.current = null;
    if (pending) {
      pending();
    }
  }, []);

  const lockAdmin = useCallback(async () => {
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
  }, [authToken]);

  const requireAuth = useCallback(
    (action: () => void, reason?: string) => {
      if (authToken) {
        action();
      } else {
        openAuthGate(reason, action);
      }
    },
    [authToken, openAuthGate]
  );

  const openEditor = useCallback(() => {
    requireAuth(
      () => setIsEditorOpen(true),
      'Enter your admin password to customize portfolio content and settings.'
    );
  }, [requireAuth]);

  const updateConfig = useCallback(
    (updater: (prev: PortfolioConfig) => PortfolioConfig) => {
      if (!authToken) return;
      setConfig((prev) => updater(prev));
    },
    [authToken]
  );

  const resetConfig = useCallback(() => {
    if (!authToken) return;
    setConfig(DEFAULT_PORTFOLIO_CONFIG);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, [authToken]);

  const addProjectScreenshot = useCallback(
    (projectId: string, screenshot: ProjectScreenshot) => {
      if (!authToken) return;
      setConfig((prev) => ({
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
      }));
    },
    [authToken]
  );

  const removeProjectScreenshot = useCallback(
    (projectId: string, screenshotId: string) => {
      if (!authToken) return;
      setConfig((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                screenshots: p.screenshots.filter((s) => s.id !== screenshotId),
              }
            : p
        ),
      }));
    },
    [authToken]
  );

  const updateProject = useCallback(
    (updated: ProjectItem) => {
      if (!authToken) return;
      setConfig((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === updated.id ? updated : p)),
      }));
    },
    [authToken]
  );

  const addProject = useCallback(
    (project: ProjectItem) => {
      if (!authToken) return;
      setConfig((prev) => ({
        ...prev,
        projects: [project, ...prev.projects],
      }));
    },
    [authToken]
  );

  const removeProject = useCallback(
    (projectId: string) => {
      if (!authToken) return;
      setConfig((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== projectId),
      }));
    },
    [authToken]
  );

  const removeTool = useCallback(
    (categoryId: string, itemId: string) => {
      if (!authToken) return;
      setConfig((prev) => ({
        ...prev,
        tools: prev.tools.map((cat) =>
          cat.id === categoryId
            ? { ...cat, items: cat.items.filter((item) => item.id !== itemId) }
            : cat
        ),
      }));
    },
    [authToken]
  );

  const addTimelineEntry = useCallback(
    (entry: TimelineEntry) => {
      if (!authToken) return;
      setConfig((prev) => ({
        ...prev,
        journey: {
          ...prev.journey,
          entries: [...prev.journey.entries, entry],
        },
      }));
    },
    [authToken]
  );

  const removeTimelineEntry = useCallback(
    (id: string) => {
      if (!authToken) return;
      setConfig((prev) => ({
        ...prev,
        journey: {
          ...prev.journey,
          entries: prev.journey.entries.filter((e) => e.id !== id),
        },
      }));
    },
    [authToken]
  );

  const updatePortraitUrl = useCallback(
    (url: string) => {
      if (!authToken) return;
      setConfig((prev) => ({
        ...prev,
        identity: {
          ...prev.identity,
          portraitUrl: url,
          portraitIsPlaceholder: false,
        },
      }));
    },
    [authToken]
  );

  const removePortraitUrl = useCallback(() => {
    if (!authToken) return;
    setConfig((prev) => ({
      ...prev,
      identity: {
        ...prev.identity,
        portraitUrl: '',
        portraitIsPlaceholder: true,
      },
    }));
  }, [authToken]);

  return (
    <PortfolioContext.Provider
      value={{
        config,
        updateConfig,
        resetConfig,
        addProjectScreenshot,
        removeProjectScreenshot,
        updateProject,
        addProject,
        removeProject,
        removeTool,
        addTimelineEntry,
        removeTimelineEntry,
        updatePortraitUrl,
        removePortraitUrl,
        isEditorOpen,
        setIsEditorOpen,
        openEditor,
        isDeployGuideOpen,
        setIsDeployGuideOpen,
        isAdminUnlocked,
        isAuthModalOpen,
        authPromptReason,
        openAuthGate,
        closeAuthGate,
        completeAuth,
        lockAdmin,
        requireAuth,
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
