import React, { useEffect, useState } from 'react';
import { X, Plus, Trash2, Download, RotateCcw, Check, Lock } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

type EditorTab = 'identity' | 'contact' | 'tools' | 'projects' | 'export';

export const ConfigEditorModal: React.FC = () => {
  const {
    config,
    updateConfig,
    resetConfig,
    removeProject,
    removeTimelineEntry,
    isEditorOpen,
    setIsEditorOpen,
    isAdminUnlocked,
    lockAdmin,
  } = usePortfolio();
  const [tab, setTab] = useState<EditorTab>('identity');
  const [newToolName, setNewToolName] = useState('');
  const [selectedToolCatId, setSelectedToolCatId] = useState(config.tools[0]?.id || 'erp-systems');
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);

  useEffect(() => {
    if (!isEditorOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsEditorOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEditorOpen, setIsEditorOpen]);

  if (!isEditorOpen || !isAdminUnlocked) return null;

  const handleAddTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToolName.trim()) return;
    updateConfig((prev) => ({
      ...prev,
      tools: prev.tools.map((cat) =>
        cat.id === selectedToolCatId
          ? {
              ...cat,
              items: [
                ...cat.items,
                {
                  id: `tool-${Date.now()}`,
                  name: newToolName.trim(),
                  status: 'confirmed',
                },
              ],
            }
          : cat
      ),
    }));
    setNewToolName('');
  };

  const handleRemoveTool = (catId: string, itemId: string) => {
    updateConfig((prev) => ({
      ...prev,
      tools: prev.tools.map((cat) =>
        cat.id === catId
          ? { ...cat, items: cat.items.filter((i) => i.id !== itemId) }
          : cat
      ),
    }));
  };

  const handleCopyConfig = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="config-editor-title"
      onClick={() => setIsEditorOpen(false)}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#11151C] border border-white/[0.12] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-6 border-b border-white/[0.08]">
          <div>
            <span className="font-mono-tech text-xs text-[#8B9CFF]">
              Centralized Portfolio Configuration
            </span>
            <h3
              id="config-editor-title"
              className="font-display text-xl font-bold text-[#F1F3F6] mt-1"
            >
              Customize Content &amp; Export Settings
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void lockAdmin()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#171C25] border border-white/10 text-xs font-medium text-[#53D6BB] hover:border-[#53D6BB]/50 transition-colors cursor-pointer min-h-[40px]"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              aria-label="Close configuration editor"
              className="w-10 h-10 rounded-lg bg-[#171C25] border border-white/10 flex items-center justify-center text-[#9AA4B2] hover:text-[#F1F3F6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Editor Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#090B0F] border border-white/[0.08] mb-6">
          {(
            [
              { id: 'identity', label: 'Identity' },
              { id: 'contact', label: 'Contact & Socials' },
              { id: 'tools', label: 'Tools & Stack' },
              { id: 'projects', label: 'Projects & Timeline' },
              { id: 'export', label: 'Export / Reset' },
            ] as { id: EditorTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[#171C25] text-[#F1F3F6] border border-[#8B9CFF]/50'
                  : 'text-[#9AA4B2] hover:text-[#F1F3F6]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'identity' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Your Full Name (Footer &amp; Schema)
                </label>
                <input
                  type="text"
                  value={config.identity.fullName}
                  onChange={(e) =>
                    updateConfig((prev) => ({
                      ...prev,
                      identity: { ...prev.identity, fullName: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                  Top Bar Wordmark
                </label>
                <input
                  type="text"
                  value={config.identity.brandMark}
                  onChange={(e) =>
                    updateConfig((prev) => ({
                      ...prev,
                      identity: { ...prev.identity, brandMark: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                Professional Title
              </label>
              <input
                type="text"
                value={config.identity.title}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, title: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                Hero Introduction
              </label>
              <textarea
                rows={3}
                value={config.identity.heroIntro}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, heroIntro: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              />
            </div>
          </div>
        )}

        {tab === 'contact' && (
          <div className="space-y-4">
            <div>
              <label className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5">
                Primary Email Address (used for Inquiry Composer)
              </label>
              <input
                type="email"
                placeholder="name@domain.com"
                value={config.contact.email}
                onChange={(e) => {
                  const val = e.target.value;
                  updateConfig((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      email: val,
                      links: prev.contact.links.map((l) =>
                        l.id === 'email'
                          ? {
                              ...l,
                              value: val || 'Configure your email address',
                              href: val ? `mailto:${val}` : '',
                            }
                          : l
                      ),
                    },
                  }));
                }}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              />
            </div>

            <div className="space-y-3 pt-2">
              {config.contact.links
                .filter((l) => l.id !== 'email')
                .map((link) => (
                  <div
                    key={link.id}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end p-3.5 rounded-xl bg-[#090B0F] border border-white/[0.07]"
                  >
                    <div>
                      <label className="block font-mono-tech text-[11px] text-[#9AA4B2] mb-1">
                        {link.label} Display Text
                      </label>
                      <input
                        type="text"
                        value={link.value}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            contact: {
                              ...prev.contact,
                              links: prev.contact.links.map((item) =>
                                item.id === link.id ? { ...item, value: e.target.value } : item
                              ),
                            },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#11151C] border border-white/10 text-xs text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono-tech text-[11px] text-[#9AA4B2] mb-1">
                        {link.label} URL
                      </label>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={link.href}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            contact: {
                              ...prev.contact,
                              links: prev.contact.links.map((item) =>
                                item.id === link.id ? { ...item, href: e.target.value } : item
                              ),
                            },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#11151C] border border-white/10 text-xs text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateConfig((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            links: prev.contact.links.filter((item) => item.id !== link.id),
                          },
                        }))
                      }
                      aria-label={`Remove ${link.label}`}
                      title={`Delete ${link.label}`}
                      className="p-2.5 rounded-lg bg-[#11151C] border border-white/10 text-[#9AA4B2] hover:text-red-400 hover:border-red-400/40 transition-colors cursor-pointer justify-self-end"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newLinkLabel.trim()) return;
                const label = newLinkLabel.trim();
                const href = newLinkUrl.trim();
                updateConfig((prev) => ({
                  ...prev,
                  contact: {
                    ...prev.contact,
                    links: [
                      ...prev.contact.links,
                      {
                        id: `link-${Date.now()}`,
                        label,
                        platform: 'website',
                        value: href || label,
                        href,
                      },
                    ],
                  },
                }));
                setNewLinkLabel('');
                setNewLinkUrl('');
              }}
              className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-white/[0.06]"
            >
              <input
                type="text"
                placeholder="Channel label (e.g. Portfolio, X)"
                value={newLinkLabel}
                onChange={(e) => setNewLinkLabel(e.target.value)}
                className="sm:w-44 px-3 py-2 rounded-lg bg-[#090B0F] border border-white/12 text-xs text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              />
              <input
                type="url"
                placeholder="https://..."
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg bg-[#090B0F] border border-white/12 text-xs text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#53D6BB] text-[#090B0F] text-xs font-semibold hover:bg-[#6BE0C8] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Link</span>
              </button>
            </form>
          </div>
        )}

        {tab === 'tools' && (
          <div className="space-y-5">
            <form onSubmit={handleAddTool} className="flex flex-col sm:flex-row gap-2.5">
              <select
                value={selectedToolCatId}
                onChange={(e) => setSelectedToolCatId(e.target.value)}
                className="px-3 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-xs text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              >
                {config.tools.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.category}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Add confirmed tool or platform..."
                value={newToolName}
                onChange={(e) => setNewToolName(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#53D6BB] text-[#090B0F] text-xs font-semibold hover:bg-[#6BE0C8] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Tool</span>
              </button>
            </form>

            <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-1">
              {config.tools.map((cat) => (
                <div
                  key={cat.id}
                  className="p-4 rounded-xl bg-[#090B0F] border border-white/[0.07]"
                >
                  <h4 className="font-display text-sm font-semibold text-[#F1F3F6] mb-2.5">
                    {cat.category}
                  </h4>
                  <div className="space-y-1.5">
                    {cat.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-white/[0.05] last:border-b-0"
                      >
                        <span className="text-[#F1F3F6]/90">
                          {item.name}{' '}
                          {item.status === 'placeholder' && (
                            <span className="text-[#9AA4B2]">(Placeholder)</span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTool(cat.id, item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1 text-[#9AA4B2] hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'projects' && (
          <div className="space-y-5 max-h-[55vh] overflow-y-auto pr-1">
            <div className="p-4 rounded-xl bg-[#090B0F] border border-white/[0.07]">
              <h4 className="font-display text-sm font-semibold text-[#F1F3F6] mb-3">
                Projects ({config.projects.length})
              </h4>
              {config.projects.length === 0 ? (
                <p className="text-xs text-[#9AA4B2]">No project entries left.</p>
              ) : (
                <div className="space-y-2">
                  {config.projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="flex items-center justify-between gap-3 py-2 border-b border-white/[0.05] last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#F1F3F6] truncate">{proj.title}</p>
                        <p className="font-mono-tech text-[11px] text-[#9AA4B2] truncate">
                          {proj.category} · {proj.screenshots.length} image(s)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeProject(proj.id)}
                        aria-label={`Delete project ${proj.title}`}
                        className="p-1.5 rounded-lg bg-[#11151C] border border-white/10 text-[#9AA4B2] hover:text-red-400 hover:border-red-400/40 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#090B0F] border border-white/[0.07]">
              <h4 className="font-display text-sm font-semibold text-[#F1F3F6] mb-3">
                Experience Timeline ({config.journey.entries.length})
              </h4>
              {config.journey.entries.length === 0 ? (
                <p className="text-xs text-[#9AA4B2]">No experience entries added yet.</p>
              ) : (
                <div className="space-y-2">
                  {config.journey.entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 py-2 border-b border-white/[0.05] last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#F1F3F6] truncate">
                          {entry.position} — {entry.company}
                        </p>
                        <p className="font-mono-tech text-[11px] text-[#9AA4B2] truncate">
                          {entry.period}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeTimelineEntry(entry.id)}
                        aria-label={`Delete ${entry.position}`}
                        className="p-1.5 rounded-lg bg-[#11151C] border border-white/10 text-[#9AA4B2] hover:text-red-400 hover:border-red-400/40 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'export' && (
          <div className="space-y-4">
            <p className="text-sm text-[#9AA4B2] leading-relaxed">
              Changes made here are saved immediately in your browser&apos;s local storage for live previewing. Before publishing publicly to Cloud Run, export this configuration and update <code className="font-mono-tech text-xs text-[#F1F3F6]">src/data/portfolioConfig.ts</code> so all visitors see your permanent content.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#8B9CFF] text-[#090B0F] text-xs font-semibold hover:bg-[#9FADFF] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download portfolio-config.json</span>
              </button>

              <button
                type="button"
                onClick={handleCopyConfig}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171C25] border border-white/12 text-xs font-medium text-[#F1F3F6] hover:border-[#53D6BB]/50 cursor-pointer"
              >
                {copiedJson ? (
                  <Check className="w-4 h-4 text-[#53D6BB]" />
                ) : null}
                <span>{copiedJson ? 'JSON Copied' : 'Copy JSON'}</span>
              </button>

              <button
                type="button"
                onClick={resetConfig}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#090B0F] border border-red-400/30 text-xs font-medium text-red-300 hover:bg-red-500/10 cursor-pointer ml-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Default</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
