import React from 'react';
import { ArrowRight, ArrowDownRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { Hero3DCanvas } from './Hero3DCanvas';
import { MagneticButton } from './MagneticButton';

const CORE_PILLARS = [
  {
    index: '01',
    title: 'ERP Systems & Business Operations',
    summary: 'Connecting procurement, purchase orders, inventory, and accounting workflows.',
    href: '#domain-erp',
  },
  {
    index: '02',
    title: 'IT Support & System Operations',
    summary: 'Supporting users, diagnosing issues, and maintaining reliable daily systems.',
    href: '#domain-support',
  },
  {
    index: '03',
    title: 'Network Engineering & NOC',
    summary: 'Understanding LAN/WAN connectivity, monitoring, and infrastructure availability.',
    href: '#domain-network',
  },
  {
    index: '04',
    title: 'AI-Assisted App Development',
    summary: 'Translating operational ideas into working prototypes and practical web tools.',
    href: '#domain-ai',
  },
];

export const HeroSection: React.FC = () => {
  const { config } = usePortfolio();
  const prefersReducedMotion = useReducedMotion();

  const fadeProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <section
      id="top"
      className="relative pt-28 pb-16 sm:pt-32 sm:pb-24 border-b border-white/[0.06] bg-architectural-grid"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* 2-Column Balanced Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Hierarchy */}
          <motion.div
            {...fadeProps}
            className="lg:col-span-6 flex flex-col justify-center py-2"
          >
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#53D6BB] mb-5">
              {config.identity.title}
            </p>

            <h1 className="font-display font-bold tracking-tight leading-[1.02] text-[#F1F3F6] text-[clamp(2.65rem,5vw,4.5rem)] mb-6">
              <span className="block">{config.identity.heroHeadlineLines[0]}</span>
              <span className="block">{config.identity.heroHeadlineLines[1]}</span>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#8B9CFF] to-[#53D6BB]">
                {config.identity.heroHeadlineLines[2]}
              </span>
            </h1>

            <p className="font-display text-lg sm:text-xl font-medium text-[#F1F3F6]/92 leading-snug max-w-xl mb-4">
              {config.identity.tagline}
            </p>

            <p className="text-[15px] sm:text-base text-[#9AA4B2] leading-relaxed max-w-xl mb-8">
              {config.identity.heroIntro}
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <MagneticButton href="#expertise" variant="primary">
                <span>Explore My Expertise</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
              <MagneticButton href="#projects" variant="secondary">
                <span>View My Projects</span>
              </MagneticButton>
              <MagneticButton href="#contact" variant="ghost">
                <span>Let's Connect</span>
                <ArrowDownRight className="w-4 h-4" />
              </MagneticButton>
            </div>
          </motion.div>

          {/* Right 3D Spatial Visualization */}
          <div className="lg:col-span-6 flex">
            <Hero3DCanvas />
          </div>
        </div>

        {/* Full-Width 4-Pillar Overview Strip below Hero Split */}
        <div className="mt-14 pt-8 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CORE_PILLARS.map((pillar) => (
            <a
              key={pillar.index}
              href={pillar.href}
              className="group block p-4 rounded-xl bg-[#11151C]/70 border border-white/[0.07] hover:border-[#8B9CFF]/45 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B9CFF]"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono-tech text-xs text-[#8B9CFF]">{pillar.index}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#9AA4B2] group-hover:text-[#53D6BB] group-hover:translate-x-0.5 transition-all" />
              </div>
              <h2 className="font-display text-sm font-semibold text-[#F1F3F6] mb-1.5">
                {pillar.title}
              </h2>
              <p className="text-xs text-[#9AA4B2] leading-relaxed">{pillar.summary}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
