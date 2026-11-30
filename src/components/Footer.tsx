import React from 'react';
import { SlidersHorizontal, Rocket, Lock, Unlock } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export const Footer: React.FC = () => {
  const { config, openEditor, setIsDeployGuideOpen, isAdminUnlocked, lockAdmin } = usePortfolio();
  const year = new Date().getFullYear();

  return (
    <footer className="py-10 bg-[#090B0F]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-display text-sm font-semibold text-[#F1F3F6]">
            {config.identity.brandMark}
          </p>
          <p className="text-xs text-[#9AA4B2] mt-1">
            © {year} {config.identity.fullName} · {config.identity.title}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="#expertise"
            className="text-xs text-[#9AA4B2] hover:text-[#F1F3F6] transition-colors px-2 py-1"
          >
            Expertise
          </a>
          <a
            href="#ecosystem"
            className="text-xs text-[#9AA4B2] hover:text-[#F1F3F6] transition-colors px-2 py-1"
          >
            Ecosystem
          </a>
          <a
            href="#projects"
            className="text-xs text-[#9AA4B2] hover:text-[#F1F3F6] transition-colors px-2 py-1"
          >
            Projects
          </a>
          <a
            href="#contact"
            className="text-xs text-[#9AA4B2] hover:text-[#F1F3F6] transition-colors px-2 py-1"
          >
            Contact
          </a>

          <span aria-hidden="true" className="text-white/15 hidden sm:inline">
            |
          </span>

          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#11151C] border border-white/10 text-xs font-medium text-[#F1F3F6] hover:border-[#8B9CFF]/60 transition-colors cursor-pointer min-h-[38px]"
          >
            {isAdminUnlocked ? (
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#8B9CFF]" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#8B9CFF]" />
            )}
            <span>Customize Portfolio</span>
          </button>

          {isAdminUnlocked && (
            <button
              type="button"
              onClick={() => void lockAdmin()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#11151C] border border-[#53D6BB]/40 text-xs font-medium text-[#53D6BB] hover:bg-[#53D6BB]/10 transition-colors cursor-pointer min-h-[38px]"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>Lock Edit Mode</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsDeployGuideOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#11151C] border border-white/10 text-xs font-medium text-[#F1F3F6] hover:border-[#53D6BB]/60 transition-colors cursor-pointer min-h-[38px]"
          >
            <Rocket className="w-3.5 h-3.5 text-[#53D6BB]" />
            <span>Public Deployment Guide</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
