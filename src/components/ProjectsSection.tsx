import React, { useState } from 'react';
import { ArrowUpRight, Plus, Image as ImageIcon, Lock, Trash2 } from 'lucide-react';
import { PROJECT_CATEGORIES, ProjectCategory, ProjectItem } from '../data/portfolioConfig';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectModal } from './ProjectModal';

export const ProjectsSection: React.FC = () => {
  const { config, addProject, removeProject, isAdminUnlocked, requireAuth } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredProjects =
    selectedCategory === 'All'
      ? config.projects
      : config.projects.filter((p) => p.category === selectedCategory);

  const activeProject =
    config.projects.find((p) => p.id === activeProjectId) || null;

  const handleCreateProject = () => {
    requireAuth(() => {
      const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: 'New Practical Solution',
      category:
        selectedCategory === 'All' ? 'AI-Assisted Web Applications' : selectedCategory,
      isPlaceholder: false,
      objective: 'Describe the business or technical problem this work addressed.',
      role: 'IT Systems & Infrastructure Specialist',
      approach: 'Explain your troubleshooting, engineering, or prototyping approach.',
      tools: ['Confirmed Tool'],
      description: 'Add a concise overview of the work and upload screenshots below.',
      outcome: 'Add verified outcome when known.',
      projectUrl: '',
      screenshots: [],
    };
      addProject(newProj);
      setActiveProjectId(newProj.id);
    }, 'Enter your admin password to add a new project entry.');
  };

  return (
    <section id="projects" className="py-20 sm:py-28 border-b border-white/[0.06]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.16em] uppercase text-[#8B9CFF] mb-3">
              Portfolio Gallery &amp; Templates
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F3F6] mb-3">
              SELECTED WORKS &amp; PRACTICAL SOLUTIONS.
            </h2>
            <p className="text-sm sm:text-base text-[#9AA4B2] leading-relaxed">
              Structured project layouts across all six core categories. Open any card to edit details, attach live links, or upload screenshots and diagrams.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreateProject}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171C25] border border-white/15 text-xs font-semibold text-[#F1F3F6] hover:border-[#53D6BB]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto min-h-[42px]"
          >
            {isAdminUnlocked ? (
              <Plus className="w-4 h-4 text-[#53D6BB]" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#8B9CFF]" />
            )}
            <span>Add Project Entry</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-2 mb-10 pb-6 border-b border-white/[0.06]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'All'}
            onClick={() => setSelectedCategory('All')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[38px] ${
              selectedCategory === 'All'
                ? 'bg-[#8B9CFF] text-[#090B0F] font-semibold'
                : 'bg-[#11151C] text-[#9AA4B2] border border-white/[0.07] hover:text-[#F1F3F6]'
            }`}
          >
            All Categories ({config.projects.length})
          </button>

          {PROJECT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[38px] ${
                selectedCategory === category
                  ? 'bg-[#171C25] text-[#F1F3F6] border border-[#8B9CFF]/60'
                  : 'bg-[#11151C] text-[#9AA4B2] border border-white/[0.07] hover:text-[#F1F3F6]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Project Cards Grid */}
        {filteredProjects.length === 0 ? (
          <div className="rounded-2xl bg-[#11151C] border border-dashed border-white/[0.14] p-10 text-center">
            <p className="font-display text-base font-semibold text-[#F1F3F6] mb-1.5">
              No projects in this view yet
            </p>
            <p className="text-sm text-[#9AA4B2]">
              Use &ldquo;Add Project Entry&rdquo; above to add a new project card.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => {
              const cover = project.screenshots[0];
              const isConfirming = confirmDeleteId === project.id;
              return (
                <article
                  key={project.id}
                  className="group rounded-2xl bg-[#11151C] border border-white/[0.08] hover:border-[#8B9CFF]/50 transition-all overflow-hidden flex flex-col justify-between"
                >
                  {/* Visual Preview / Clean CSS Typographic Fallback */}
                  <button
                    type="button"
                    onClick={() => setActiveProjectId(project.id)}
                    className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B9CFF] flex-1"
                  >
                    <div className="relative aspect-[4/3] bg-[#090B0F] border-b border-white/[0.06] overflow-hidden">
                      {cover ? (
                        <img
                          src={cover.url}
                          alt={cover.caption || project.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-architectural-grid">
                          <ImageIcon className="w-7 h-7 text-[#9AA4B2]/50 mb-2" />
                          <span className="font-mono-tech text-[11px] text-[#9AA4B2]">
                            Screenshot Slot Ready
                          </span>
                          <span className="text-xs text-[#9AA4B2]/70 mt-1">
                            Click to inspect &amp; upload evidence
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#090B0F]/85 to-transparent pointer-events-none" />
                    </div>

                    <div className="p-6 pb-4">
                      {/* Zero-Pill Unboxed Metadata */}
                      <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#9AA4B2] mb-2.5">
                        <span className="text-[#53D6BB] truncate">{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="shrink-0">
                          {project.isPlaceholder ? 'Editable Template' : 'Documented'}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-semibold text-[#F1F3F6] group-hover:text-[#8B9CFF] transition-colors mb-2.5">
                        {project.title}
                      </h3>

                      <p className="text-sm text-[#9AA4B2] leading-relaxed line-clamp-3">
                        {project.description}
                      </p>
                    </div>
                  </button>

                  <div className="px-6 pb-5 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
                    <span className="text-xs text-[#9AA4B2] truncate">
                      {project.tools.slice(0, 2).join(' · ')}
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      {isAdminUnlocked &&
                        (isConfirming ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                removeProject(project.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded bg-red-500/20 border border-red-400/50 text-[11px] font-semibold text-red-300 hover:bg-red-500/30 cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded bg-[#171C25] border border-white/10 text-[11px] text-[#9AA4B2] hover:text-[#F1F3F6] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(project.id)}
                            aria-label={`Delete ${project.title}`}
                            title="Delete project"
                            className="p-1.5 rounded-lg bg-[#171C25] border border-white/10 text-[#9AA4B2] hover:text-red-400 hover:border-red-400/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ))}

                      <button
                        type="button"
                        onClick={() => setActiveProjectId(project.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#8B9CFF] hover:text-[#53D6BB] transition-colors cursor-pointer"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProjectId(null)}
      />
    </section>
  );
};
