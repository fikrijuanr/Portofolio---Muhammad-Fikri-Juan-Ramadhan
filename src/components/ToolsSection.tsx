import React from 'react';
import { SlidersHorizontal, Lock, Trash2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export const ToolsSection: React.FC = () => {
  const { config, openEditor, removeTool, isAdminUnlocked } = usePortfolio();

  return (
    <section
      id="tools"
      className="py-20 sm:py-28 bg-[#11151C]/55 border-b border-white/[0.06]"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-8 border-b border-white/[0.08]">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.16em] uppercase text-[#53D6BB] mb-3">
              Technical Environment &amp; Stack
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F3F6] mb-3">
              TOOLS I WORK WITH.
            </h2>
            <p className="text-sm sm:text-base text-[#9AA4B2] leading-relaxed">
              Organized across operational, infrastructure, monitoring, and development layers. Only confirmed capabilities are shown by default; specific vendor platforms can be added cleanly through the portfolio configuration.
            </p>
          </div>

          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171C25] border border-white/15 text-xs font-semibold text-[#F1F3F6] hover:border-[#8B9CFF]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto min-h-[42px]"
          >
            {isAdminUnlocked ? (
              <SlidersHorizontal className="w-4 h-4 text-[#8B9CFF]" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#8B9CFF]" />
            )}
            <span>Manage Tools List</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {config.tools.map((cat, idx) => (
            <div
              key={cat.id}
              className="rounded-2xl bg-[#090B0F] border border-white/[0.08] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono-tech text-xs text-[#8B9CFF]">
                    0{idx + 1}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#9AA4B2]">
                    {cat.items.length} entries
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold text-[#F1F3F6] mb-2">
                  {cat.category}
                </h3>
                <p className="text-xs sm:text-sm text-[#9AA4B2] leading-relaxed mb-5">
                  {cat.description}
                </p>

                <ul className="space-y-2.5 pt-4 border-t border-white/[0.06]">
                  {cat.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-0.5 py-1.5 border-b border-white/[0.04] last:border-b-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm ${
                            item.status === 'placeholder'
                              ? 'text-[#9AA4B2] italic'
                              : 'text-[#F1F3F6]'
                          }`}
                        >
                          {item.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#9AA4B2]">
                            {item.status === 'placeholder' ? 'Placeholder' : 'Core'}
                          </span>
                          {isAdminUnlocked && (
                            <button
                              type="button"
                              onClick={() => removeTool(cat.id, item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="p-1 rounded text-[#9AA4B2] hover:text-red-400 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {item.note && (
                        <span className="text-[11px] text-[#9AA4B2]/80">{item.note}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
