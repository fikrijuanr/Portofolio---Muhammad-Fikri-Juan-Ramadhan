import React, { useEffect, useState } from 'react';
import { X, Upload, ExternalLink, Trash2, Pencil, Check, Lock } from 'lucide-react';
import { PROJECT_CATEGORIES, ProjectCategory, ProjectItem } from '../data/portfolioConfig';
import { usePortfolio } from '../context/PortfolioContext';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const {
    uploadProjectScreenshotFile,
    removeProjectScreenshot,
    updateProject,
    removeProject,
    isAdminUnlocked,
    requireAuth,
    openAuthGate,
  } = usePortfolio();
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [captionInput, setCaptionInput] = useState('');
  const [uploadingShot, setUploadingShot] = useState(false);
  const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProjectItem | null>(project);
  const [toolsText, setToolsText] = useState('');

  useEffect(() => {
    setDraft(project);
    setToolsText(project ? project.tools.join(', ') : '');
    setIsEditing(false);
    setConfirmDelete(false);
    setActiveImageUrl(null);
  }, [project]);

  useEffect(() => {
    if (!isAdminUnlocked) {
      if (isEditing) setIsEditing(false);
      if (confirmDelete) setConfirmDelete(false);
    }
  }, [isAdminUnlocked, isEditing, confirmDelete]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeImageUrl) setActiveImageUrl(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, activeImageUrl, onClose]);

  if (!project || !draft) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdminUnlocked) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingShot(true);
    try {
      await uploadProjectScreenshotFile(project.id, file, captionInput.trim() || file.name);
      setCaptionInput('');
    } finally {
      setUploadingShot(false);
    }
  };

  const handleSaveEdits = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTools = toolsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    updateProject({
      ...draft,
      isPlaceholder: false,
      tools: cleanedTools,
    });
    setIsEditing(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#11151C] border border-white/[0.12] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-white/[0.08]">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[#9AA4B2] mb-2">
              <span className="text-[#8B9CFF]">{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>
                {project.isPlaceholder ? 'Editable Template' : 'Portfolio Entry'}
              </span>
            </div>
            <h3
              id="project-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-[#F1F3F6]"
            >
              {project.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                requireAuth(
                  () => setIsEditing((v) => !v),
                  'Enter your admin password to edit project details.'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#171C25] border border-white/10 text-xs font-medium text-[#F1F3F6] hover:border-[#8B9CFF]/60 transition-colors cursor-pointer min-h-[40px]"
            >
              {isAdminUnlocked ? (
                <>
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Cancel Edit' : 'Edit Entry'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-[#8B9CFF]" />
                  <span>Unlock to Edit</span>
                </>
              )}
            </button>

            {isAdminUnlocked &&
              (confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      removeProject(project.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-red-500/20 border border-red-400/50 text-xs font-semibold text-red-300 hover:bg-red-500/30 transition-colors cursor-pointer min-h-[40px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirm Delete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2.5 py-2 rounded-lg bg-[#171C25] border border-white/10 text-xs text-[#9AA4B2] hover:text-[#F1F3F6] cursor-pointer min-h-[40px]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label={`Delete project ${project.title}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#171C25] border border-white/10 text-xs font-medium text-red-300 hover:border-red-400/50 hover:bg-red-500/10 transition-colors cursor-pointer min-h-[40px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Delete</span>
                </button>
              ))}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#171C25] border border-white/10 text-[#9AA4B2] hover:text-[#F1F3F6] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveEdits} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Category
                </label>
                <select
                  value={draft.category}
                  onChange={(e) =>
                    setDraft({ ...draft, category: e.target.value as ProjectCategory })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                >
                  {PROJECT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                Problem or Objective
              </label>
              <textarea
                rows={2}
                value={draft.objective}
                onChange={(e) => setDraft({ ...draft, objective: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  My Role
                </label>
                <input
                  type="text"
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Tools &amp; Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  value={toolsText}
                  onChange={(e) => setToolsText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                Approach
              </label>
              <textarea
                rows={2}
                value={draft.approach}
                onChange={(e) => setDraft({ ...draft, approach: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                Project Description
              </label>
              <textarea
                rows={3}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Outcome (if known)
                </label>
                <input
                  type="text"
                  value={draft.outcome}
                  onChange={(e) => setDraft({ ...draft, outcome: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Project Link (optional URL)
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={draft.projectUrl}
                  onChange={(e) => setDraft({ ...draft, projectUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B9CFF] text-[#090B0F] text-sm font-semibold hover:bg-[#9FADFF] transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save Project Details</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            {/* Key Project Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-1">
                    Problem or Objective
                  </h4>
                  <p className="text-sm text-[#F1F3F6]/90 leading-relaxed">{project.objective}</p>
                </div>
                <div>
                  <h4 className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-1">
                    My Role
                  </h4>
                  <p className="text-sm text-[#F1F3F6] font-medium">{project.role}</p>
                </div>
                <div>
                  <h4 className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-1">
                    Tools &amp; Technologies
                  </h4>
                  <p className="text-sm text-[#53D6BB]">
                    {project.tools.length > 0 ? project.tools.join(' · ') : 'Not specified yet'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-1">
                    Approach
                  </h4>
                  <p className="text-sm text-[#9AA4B2] leading-relaxed">{project.approach}</p>
                </div>
                <div>
                  <h4 className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-1">
                    Project Description
                  </h4>
                  <p className="text-sm text-[#9AA4B2] leading-relaxed">{project.description}</p>
                </div>
                {project.outcome && (
                  <div>
                    <h4 className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-1">
                      Outcome
                    </h4>
                    <p className="text-sm text-[#F1F3F6]/90 leading-relaxed">{project.outcome}</p>
                  </div>
                )}
              </div>
            </div>

            {project.projectUrl && (
              <div className="pt-2">
                <a
                  href={project.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B9CFF] text-[#090B0F] text-xs font-semibold hover:bg-[#9FADFF] transition-colors"
                >
                  <span>Open Project Link</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {/* Evidence / Screenshot Upload & Gallery */}
            <div className="pt-6 border-t border-white/[0.08]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <h4 className="font-display text-base font-semibold text-[#F1F3F6]">
                    Screenshots &amp; Project Evidence
                  </h4>
                  <p className="text-xs text-[#9AA4B2] mt-0.5">
                    Upload screenshots of applications, ERP workflows, or network diagrams.
                  </p>
                </div>

                {isAdminUnlocked ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Optional caption..."
                      value={captionInput}
                      onChange={(e) => setCaptionInput(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#090B0F] border border-white/10 text-xs text-[#F1F3F6] placeholder:text-[#9AA4B2]/60 focus:outline-none focus:border-[#8B9CFF] min-h-[38px]"
                    />
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#171C25] border border-[#53D6BB]/50 text-xs font-medium text-[#53D6BB] hover:bg-[#53D6BB]/10 transition-colors cursor-pointer min-h-[38px]">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingShot ? 'Saving...' : 'Upload Screenshot'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingShot}
                        onChange={(e) => void handleFileUpload(e)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      openAuthGate(
                        'Enter your admin password to upload or manage project screenshots.'
                      )
                    }
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#171C25] border border-white/12 text-xs font-medium text-[#9AA4B2] hover:text-[#F1F3F6] hover:border-[#8B9CFF]/50 transition-colors cursor-pointer min-h-[38px]"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#8B9CFF]" />
                    <span>Unlock to Upload Photos</span>
                  </button>
                )}
              </div>

              {project.screenshots.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.screenshots.map((shot) => (
                    <div
                      key={shot.id}
                      className="group relative rounded-xl overflow-hidden bg-[#090B0F] border border-white/[0.08]"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveImageUrl(shot.url)}
                        className="block w-full text-left cursor-pointer"
                      >
                        <img
                          src={shot.url}
                          alt={shot.caption}
                          referrerPolicy="no-referrer"
                          className="w-full aspect-[4/3] object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        />
                      </button>
                      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-t border-white/[0.06]">
                        <span className="text-xs text-[#9AA4B2] truncate">{shot.caption}</span>
                        {isAdminUnlocked && (
                          <button
                            type="button"
                            onClick={() => removeProjectScreenshot(project.id, shot.id)}
                            aria-label={`Remove ${shot.caption}`}
                            className="p-1.5 rounded text-[#9AA4B2] hover:text-red-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-[#090B0F] border border-dashed border-white/15 p-8 text-center">
                  <p className="text-sm text-[#9AA4B2]">
                    No screenshots uploaded for this entry yet. Use &ldquo;Upload Screenshot&rdquo; above to attach visual evidence.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox for Uploaded Screenshot */}
      {activeImageUrl && (
        <div
          className="fixed inset-0 z-60 bg-black/92 flex items-center justify-center p-4"
          onClick={() => setActiveImageUrl(null)}
        >
          <button
            type="button"
            onClick={() => setActiveImageUrl(null)}
            aria-label="Close image preview"
            className="absolute top-5 right-5 w-11 h-11 rounded-lg bg-[#171C25] border border-white/15 flex items-center justify-center text-[#F1F3F6] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={activeImageUrl}
            alt="Full screen project screenshot"
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[88vh] rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
