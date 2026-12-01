import React, { useState } from 'react';
import { Upload, User, Lock, Trash2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

const PERSPECTIVES = [
  {
    index: '01',
    title: 'Business Process Awareness',
    detail:
      'Seeing how purchasing, inventory, and accounting depend on accurate ERP records and smooth user workflows.',
  },
  {
    index: '02',
    title: 'Operational Reliability',
    detail:
      'Combining direct IT support with network and NOC visibility to keep systems connected and dependable.',
  },
  {
    index: '03',
    title: 'Practical Solution Building',
    detail:
      'Using AI-assisted application development to turn real operational pain points into usable web tools.',
  },
];

export const AboutSection: React.FC = () => {
  const { config, uploadPortraitFile, removePortraitUrl, isAdminUnlocked, openAuthGate } =
    usePortfolio();
  const [imgError, setImgError] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdminUnlocked) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      setImgError(false);
      await uploadPortraitFile(file);
    } finally {
      setUploading(false);
    }
  };

  return (
    <section id="about" className="py-20 sm:py-28 border-b border-white/[0.06]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Portrait Placeholder Column */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 rounded-2xl overflow-hidden bg-[#11151C] border border-white/[0.08] flex flex-col justify-between min-h-[380px]">
              {!imgError && config.identity.portraitUrl ? (
                <img
                  src={config.identity.portraitUrl}
                  alt={`${config.identity.fullName} — ${config.identity.title}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover aspect-[3/4] lg:aspect-auto lg:min-h-[480px]"
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-10 bg-architectural-grid text-center">
                  <User className="w-12 h-12 text-[#9AA4B2]/50 mb-3" />
                  <p className="font-display text-sm font-medium text-[#F1F3F6]">
                    Portrait Placeholder
                  </p>
                  <p className="text-xs text-[#9AA4B2] mt-1">
                    Upload your photo to personalize this frame
                  </p>
                </div>
              )}

              <div className="px-5 py-3.5 bg-[#090B0F]/92 border-t border-white/[0.08] flex items-center justify-between gap-3">
                <span className="font-mono-tech text-[11px] text-[#9AA4B2]">
                  {config.identity.portraitIsPlaceholder
                    ? 'Editorial Portrait Placeholder'
                    : 'Custom Portrait'}
                </span>
                {isAdminUnlocked ? (
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B9CFF] hover:text-[#53D6BB] transition-colors cursor-pointer whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? 'Saving...' : 'Replace Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploading}
                        onChange={(e) => void handlePortraitUpload(e)}
                        className="sr-only"
                      />
                    </label>
                    {config.identity.portraitUrl && (
                      <button
                        type="button"
                        onClick={removePortraitUrl}
                        aria-label="Remove portrait photo"
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-300 hover:text-red-400 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      openAuthGate('Enter your admin password to replace the portrait photo.')
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9AA4B2] hover:text-[#8B9CFF] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Unlock to Replace Photo</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Editorial Text Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="font-mono-tech text-xs tracking-[0.16em] uppercase text-[#8B9CFF] mb-3">
              Perspective &amp; Approach
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F3F6] mb-6">
              {config.identity.aboutTitle}
            </h2>

            <div className="space-y-4 text-[15px] sm:text-base text-[#9AA4B2] leading-relaxed max-w-2xl mb-10">
              {config.identity.aboutParagraphs.map((para, idx) => (
                <p key={idx} className={idx === 0 ? 'text-[#F1F3F6] font-medium text-lg' : ''}>
                  {para}
                </p>
              ))}
            </div>

            <div className="pt-8 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-5">
              {PERSPECTIVES.map((item) => (
                <div
                  key={item.index}
                  className="p-4 rounded-xl bg-[#11151C] border border-white/[0.07]"
                >
                  <span className="font-mono-tech text-xs text-[#53D6BB] block mb-2">
                    {item.index}
                  </span>
                  <h3 className="font-display text-sm font-semibold text-[#F1F3F6] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#9AA4B2] leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
