import React, { useEffect, useState } from 'react';
import { Plus, Trash2, EyeOff, Eye, Check, Lock } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { TimelineEntry } from '../data/portfolioConfig';

export const JourneySection: React.FC = () => {
  const {
    config,
    updateConfig,
    addTimelineEntry,
    removeTimelineEntry,
    isAdminUnlocked,
    requireAuth,
  } = usePortfolio();
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!isAdminUnlocked && isAdding) {
      setIsAdding(false);
    }
  }, [isAdminUnlocked, isAdding]);

  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [period, setPeriod] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [achievements, setAchievements] = useState('');
  const [relevantProjects, setRelevantProjects] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminUnlocked) return;
    if (!company.trim() || !position.trim()) return;

    const entry: TimelineEntry = {
      id: `job-${Date.now()}`,
      company: company.trim(),
      position: position.trim(),
      period: period.trim() || 'Period editable',
      responsibilities: responsibilities
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      achievements: achievements
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      relevantProjects: relevantProjects
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    addTimelineEntry(entry);
    setCompany('');
    setPosition('');
    setPeriod('');
    setResponsibilities('');
    setAchievements('');
    setRelevantProjects('');
    setIsAdding(false);
  };

  const toggleVisibilityWhenEmpty = () => {
    requireAuth(() => {
      updateConfig((prev) => ({
        ...prev,
        journey: {
          ...prev.journey,
          visibleWhenEmpty: !prev.journey.visibleWhenEmpty,
        },
      }));
    }, 'Enter your admin password to change timeline visibility.');
  };

  if (config.journey.entries.length === 0 && !config.journey.visibleWhenEmpty && !isAdding) {
    return (
      <section id="journey" className="py-10 border-b border-white/[0.06]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          <span className="font-mono-tech text-xs text-[#9AA4B2]">
            Professional Journey timeline is hidden while empty.
          </span>
          <button
            type="button"
            onClick={toggleVisibilityWhenEmpty}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#11151C] border border-white/10 text-xs text-[#F1F3F6] hover:border-[#8B9CFF]/50 transition-colors cursor-pointer"
          >
            {isAdminUnlocked ? <Eye className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5 text-[#8B9CFF]" />}
            <span>Show Timeline Section</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="journey"
      className="py-20 sm:py-28 bg-[#11151C]/55 border-b border-white/[0.06]"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-8 border-b border-white/[0.08]">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.16em] uppercase text-[#53D6BB] mb-3">
              Professional Journey
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F3F6] mb-3">
              EXPERIENCE TIMELINE.
            </h2>
            <p className="text-sm sm:text-base text-[#9AA4B2] leading-relaxed">
              Add your confirmed organizations, roles, employment periods, responsibilities, and related projects. No fictional employers or dates are pre-populated.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {config.journey.entries.length === 0 && (
              <button
                type="button"
                onClick={toggleVisibilityWhenEmpty}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/10 text-xs text-[#9AA4B2] hover:text-[#F1F3F6] transition-colors cursor-pointer min-h-[42px]"
              >
                {isAdminUnlocked ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#8B9CFF]" />
                )}
                <span>Hide While Empty</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                requireAuth(
                  () => setIsAdding((v) => !v),
                  'Enter your admin password to add an experience entry.'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#8B9CFF] text-[#090B0F] text-xs font-semibold hover:bg-[#9FADFF] transition-colors cursor-pointer min-h-[42px]"
            >
              {isAdminUnlocked ? <Plus className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{isAdding ? 'Close Form' : 'Add Position'}</span>
            </button>
          </div>
        </div>

        {/* Add Position Form */}
        {isAdding && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 rounded-2xl bg-[#090B0F] border border-white/[0.1] p-6 sm:p-8 space-y-4"
          >
            <h3 className="font-display text-lg font-semibold text-[#F1F3F6] mb-2">
              Add Confirmed Experience Entry
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Company / Organization *
                </label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Organization name"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#11151C] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Position / Role *
                </label>
                <input
                  type="text"
                  required
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="e.g., IT Support & ERP Operations"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#11151C] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Employment Period
                </label>
                <input
                  type="text"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  placeholder="e.g., 2023 – Present"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#11151C] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Responsibilities (one per line)
                </label>
                <textarea
                  rows={3}
                  value={responsibilities}
                  onChange={(e) => setResponsibilities(e.target.value)}
                  placeholder="Supported ERP purchasing and inventory users&#10;Troubleshot workstation and LAN connectivity issues"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#11151C] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Achievements (one per line, optional)
                </label>
                <textarea
                  rows={3}
                  value={achievements}
                  onChange={(e) => setAchievements(e.target.value)}
                  placeholder="Add confirmed operational achievements"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#11151C] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                Relevant Projects (comma-separated, optional)
              </label>
              <input
                type="text"
                value={relevantProjects}
                onChange={(e) => setRelevantProjects(e.target.value)}
                placeholder="e.g., Internal ERP Support Documentation, LAN Troubleshooting Guide"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#11151C] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#53D6BB] text-[#090B0F] text-xs font-semibold hover:bg-[#6BE0C8] transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save Timeline Entry</span>
              </button>
            </div>
          </form>
        )}

        {/* Timeline Entries or Tasteful Empty Placeholder */}
        {config.journey.entries.length === 0 ? (
          <div className="rounded-2xl bg-[#090B0F] border border-dashed border-white/[0.14] p-8 sm:p-12 text-center">
            <p className="font-mono-tech text-xs text-[#8B9CFF] mb-2">
              Timeline Ready for Your Confirmed History
            </p>
            <h3 className="font-display text-xl font-semibold text-[#F1F3F6] mb-2">
              No Employment Entries Added Yet
            </h3>
            <p className="text-sm text-[#9AA4B2] max-w-lg mx-auto mb-6">
              To keep your portfolio 100% factual, no placeholder companies or dates are invented here. Click &ldquo;Add Position&rdquo; above or edit <code className="font-mono-tech text-xs text-[#F1F3F6]">src/data/portfolioConfig.ts</code> to publish your verified roles.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {config.journey.entries.map((entry, idx) => (
              <div
                key={entry.id}
                className="rounded-2xl bg-[#090B0F] border border-white/[0.08] p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-white/[0.07]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                      <span className="text-[#53D6BB]">0{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.period}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#F1F3F6]">
                      {entry.position}
                    </h3>
                    <p className="text-sm font-medium text-[#8B9CFF] mt-0.5">{entry.company}</p>
                  </div>

                  {isAdminUnlocked && (
                    <button
                      type="button"
                      onClick={() => removeTimelineEntry(entry.id)}
                      aria-label={`Remove ${entry.position} at ${entry.company}`}
                      className="p-2 rounded-lg bg-[#11151C] border border-white/10 text-[#9AA4B2] hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {entry.responsibilities.length > 0 && (
                    <div>
                      <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-2.5">
                        Responsibilities
                      </p>
                      <ul className="space-y-2">
                        {entry.responsibilities.map((r, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-[#F1F3F6]/90">
                            <span className="font-mono-tech text-xs text-[#8B9CFF] mt-0.5">—</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {entry.achievements.length > 0 && (
                    <div>
                      <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-2.5">
                        Achievements
                      </p>
                      <ul className="space-y-2">
                        {entry.achievements.map((a, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-[#F1F3F6]/90">
                            <span className="font-mono-tech text-xs text-[#53D6BB] mt-0.5">—</span>
                            <span>{a}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {entry.relevantProjects.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-white/[0.06] flex flex-wrap items-center gap-2 text-xs text-[#9AA4B2]">
                    <span className="font-mono-tech uppercase tracking-wider text-[11px]">
                      Relevant Projects:
                    </span>
                    <span className="text-[#F1F3F6]">{entry.relevantProjects.join(' · ')}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
