import React, { createContext, useContext, useEffect, useState } from 'react';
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
  addTimelineEntry: (entry: TimelineEntry) => void;
  removeTimelineEntry: (id: string) => void;
  updatePortraitUrl: (url: string) => void;
  isEditorOpen: boolean;
  setIsEditorOpen: (open: boolean) => void;
  isDeployGuideOpen: boolean;
  setIsDeployGuideOpen: (open: boolean) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<PortfolioConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PortfolioConfig>;
        return {
          ...DEFAULT_PORTFOLIO_CONFIG,
          ...parsed,
          identity: {
            ...DEFAULT_PORTFOLIO_CONFIG.identity,
            ...(parsed.identity || {}),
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [config]);

  const updateConfig = (updater: (prev: PortfolioConfig) => PortfolioConfig) => {
    setConfig((prev) => updater(prev));
  };

  const resetConfig = () => {
    setConfig(DEFAULT_PORTFOLIO_CONFIG);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const addProjectScreenshot = (projectId: string, screenshot: ProjectScreenshot) => {
    updateConfig((prev) => ({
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
  };

  const removeProjectScreenshot = (projectId: string, screenshotId: string) => {
    updateConfig((prev) => ({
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
  };

  const updateProject = (updated: ProjectItem) => {
    updateConfig((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === updated.id ? updated : p)),
    }));
  };

  const addProject = (project: ProjectItem) => {
    updateConfig((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
    }));
  };

  const addTimelineEntry = (entry: TimelineEntry) => {
    updateConfig((prev) => ({
      ...prev,
      journey: {
        ...prev.journey,
        entries: [...prev.journey.entries, entry],
      },
    }));
  };

  const removeTimelineEntry = (id: string) => {
    updateConfig((prev) => ({
      ...prev,
      journey: {
        ...prev.journey,
        entries: prev.journey.entries.filter((e) => e.id !== id),
      },
    }));
  };

  const updatePortraitUrl = (url: string) => {
    updateConfig((prev) => ({
      ...prev,
      identity: {
        ...prev.identity,
        portraitUrl: url,
        portraitIsPlaceholder: false,
      },
    }));
  };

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
        addTimelineEntry,
        removeTimelineEntry,
        updatePortraitUrl,
        isEditorOpen,
        setIsEditorOpen,
        isDeployGuideOpen,
        setIsDeployGuideOpen,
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
