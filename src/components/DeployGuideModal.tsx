import React, { useEffect } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

const STEPS = [
  {
    step: '01',
    title: 'Finalize Your Personal Content',
    detail:
      'Update src/data/portfolioConfig.ts (or use Customize Portfolio and export JSON) with your confirmed name, email, social URLs, verified tools, timeline positions, and project screenshots.',
  },
  {
    step: '02',
    title: 'Open AI Studio Native Publish Flow',
    detail:
      'Use the native Deploy / Publish button in the Google AI Studio toolbar (top-right of the workspace) to launch the Cloud Run deployment wizard.',
  },
  {
    step: '03',
    title: 'Google Cloud Project, Permissions & Billing',
    detail:
      'Select or create a Google Cloud project, sign in with your Google account, confirm Cloud Run / Artifact Registry permissions, and ensure an active billing account is linked if prompted.',
  },
  {
    step: '04',
    title: 'Allow Public Unauthenticated Access & Deploy',
    detail:
      'Enable public access so visitors on the internet can open your portfolio without logging in, then confirm deployment. AI Studio builds the production bundle and starts the Express server on port 3000/PORT.',
  },
  {
    step: '05',
    title: 'Retrieve & Verify Your Public HTTPS URL',
    detail:
      'Once Cloud Run finishes deploying, copy the generated *.run.app HTTPS URL, test direct links, browser refresh, mobile layout, and share it publicly. Future updates simply require editing src/data/portfolioConfig.ts and re-running Publish.',
  },
];

export const DeployGuideModal: React.FC = () => {
  const { isDeployGuideOpen, setIsDeployGuideOpen } = usePortfolio();

  useEffect(() => {
    if (!isDeployGuideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDeployGuideOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDeployGuideOpen, setIsDeployGuideOpen]);

  if (!isDeployGuideOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deploy-guide-title"
      onClick={() => setIsDeployGuideOpen(false)}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#11151C] border border-white/[0.12] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-6 border-b border-white/[0.08]">
          <div>
            <span className="font-mono-tech text-xs text-[#53D6BB]">
              Google Cloud Run · AI Studio Publish Workflow
            </span>
            <h3
              id="deploy-guide-title"
              className="font-display text-xl font-bold text-[#F1F3F6] mt-1"
            >
              Public Website Deployment Guide
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsDeployGuideOpen(false)}
            aria-label="Close deployment guide"
            className="w-10 h-10 rounded-lg bg-[#171C25] border border-white/10 flex items-center justify-center text-[#9AA4B2] hover:text-[#F1F3F6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="p-4 rounded-xl bg-[#090B0F] border border-white/[0.07]"
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="font-mono-tech text-xs text-[#8B9CFF]">{item.step}</span>
                <h4 className="font-display text-sm font-semibold text-[#F1F3F6]">
                  {item.title}
                </h4>
              </div>
              <p className="text-xs sm:text-sm text-[#9AA4B2] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#53D6BB]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Production server &amp; SPA routing configured in server.ts</span>
          </div>
          <button
            type="button"
            onClick={() => setIsDeployGuideOpen(false)}
            className="px-4 py-2 rounded-lg bg-[#8B9CFF] text-[#090B0F] text-xs font-semibold hover:bg-[#9FADFF] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
