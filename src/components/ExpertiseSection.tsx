import React, { useState } from 'react';
import { ErpWorkflowVisual } from './workflows/ErpWorkflowVisual';
import { SupportWorkflowVisual } from './workflows/SupportWorkflowVisual';
import { NetworkTopologyVisual } from './workflows/NetworkTopologyVisual';
import { AiWorkflowVisual } from './workflows/AiWorkflowVisual';

type DomainFilter = 'all' | 'erp' | 'support' | 'network' | 'ai';

interface DomainData {
  id: 'erp' | 'support' | 'network' | 'ai';
  anchorId: string;
  index: string;
  categoryLabel: string;
  title: string;
  description: string;
  disclaimer?: string;
  areas: string[];
  accent: string;
  Visual: React.FC;
}

const DOMAINS: DomainData[] = [
  {
    id: 'erp',
    anchorId: 'domain-erp',
    index: '01',
    categoryLabel: 'ERP Systems & Business Operations',
    title: 'Understanding How Business Systems Work.',
    description:
      'Understanding the relationship between purchasing, inventory, and accounting processes within enterprise ERP environments, while supporting the smooth operation of business systems.',
    areas: [
      'Purchase Order (PO)',
      'Purchasing & Procurement',
      'Inventory Management',
      'Stock Monitoring',
      'Accounting Processes',
      'ERP Operational Workflows',
      'ERP User Support',
      'ERP System Troubleshooting',
    ],
    accent: '#8B9CFF',
    Visual: ErpWorkflowVisual,
  },
  {
    id: 'support',
    anchorId: 'domain-support',
    index: '02',
    categoryLabel: 'IT Support & ERP System Operations',
    title: 'Keeping Business Technology Running.',
    description:
      'Supporting users and business operations by identifying technical issues, troubleshooting systems, and helping maintain reliable IT environments.',
    areas: [
      'IT Technical Support',
      'ERP User Assistance',
      'System Troubleshooting',
      'Hardware and Software Support',
      'Operational IT Assistance',
      'Technical Problem Resolution',
      'User Support',
      'IT System Maintenance',
    ],
    accent: '#53D6BB',
    Visual: SupportWorkflowVisual,
  },
  {
    id: 'network',
    anchorId: 'domain-network',
    index: '03',
    categoryLabel: 'Network Engineering & NOC',
    title: 'Connecting and Monitoring Digital Infrastructure.',
    description:
      'Working with network infrastructure and operational monitoring to understand connectivity, identify issues, troubleshoot network problems, and support reliable IT operations.',
    areas: [
      'Network Infrastructure',
      'Network Configuration',
      'LAN / WAN',
      'TCP/IP',
      'Network Connectivity',
      'Network Troubleshooting',
      'Network Monitoring',
      'NOC Operations',
      'Incident Detection',
      'Infrastructure Availability',
    ],
    accent: '#53D6BB',
    Visual: NetworkTopologyVisual,
  },
  {
    id: 'ai',
    anchorId: 'domain-ai',
    index: '04',
    categoryLabel: 'AI-Assisted Application Development',
    title: 'Turning Ideas Into Functional Applications.',
    description:
      'Exploring the use of artificial intelligence to accelerate application development, transform ideas into working prototypes, and create practical digital tools.',
    areas: [
      'AI-Assisted Application Development',
      'AI-Powered Web Application Creation',
      'AI-Assisted Coding',
      'Application Prototyping',
      'Web Interface Development',
      'Business Tools Development',
      'Workflow Automation Exploration',
      'AI-Based Problem Solving',
    ],
    accent: '#8B9CFF',
    Visual: AiWorkflowVisual,
  },
];

export const ExpertiseSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DomainFilter>('all');

  const visibleDomains =
    activeTab === 'all' ? DOMAINS : DOMAINS.filter((d) => d.id === activeTab);

  return (
    <section id="expertise" className="py-20 sm:py-28 border-b border-white/[0.06]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-white/[0.08]">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.16em] uppercase text-[#8B9CFF] mb-3">
              Core Domains of Practice
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F3F6]">
              Understanding Systems. Solving Problems. Building Solutions.
            </h2>
          </div>

          {/* Interactive Expertise Tabs */}
          <div
            role="tablist"
            aria-label="Filter expertise domains"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#11151C] border border-white/[0.08] self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                activeTab === 'all'
                  ? 'bg-[#8B9CFF] text-[#090B0F] font-semibold'
                  : 'text-[#9AA4B2] hover:text-[#F1F3F6]'
              }`}
            >
              All 4 Domains
            </button>
            {DOMAINS.map((domain) => (
              <button
                key={domain.id}
                type="button"
                role="tab"
                aria-selected={activeTab === domain.id}
                onClick={() => setActiveTab(domain.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                  activeTab === domain.id
                    ? 'bg-[#171C25] text-[#F1F3F6] border border-white/15'
                    : 'text-[#9AA4B2] hover:text-[#F1F3F6] border border-transparent'
                }`}
              >
                {domain.index}. {domain.id === 'erp' ? 'ERP' : domain.id === 'support' ? 'IT Support' : domain.id === 'network' ? 'Network & NOC' : 'AI Apps'}
              </button>
            ))}
          </div>
        </div>

        {/* Four Distinct Domain Sections */}
        <div className="space-y-20 sm:space-y-24">
          {visibleDomains.map((domain) => {
            const VisualComponent = domain.Visual;
            return (
              <article
                key={domain.id}
                id={domain.anchorId}
                className="scroll-mt-24 space-y-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-6">
                    <div className="flex items-center gap-3 mb-3">
                      <span
                        className="font-mono-tech text-xs font-medium"
                        style={{ color: domain.accent }}
                      >
                        {domain.index}
                      </span>
                      <span aria-hidden="true" className="text-[#9AA4B2]">
                        ·
                      </span>
                      <span className="font-mono-tech text-xs tracking-wider uppercase text-[#9AA4B2]">
                        {domain.categoryLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F1F3F6] mb-4">
                      {domain.title}
                    </h3>
                    <p className="text-[15px] sm:text-base text-[#9AA4B2] leading-relaxed max-w-xl">
                      {domain.description}
                    </p>
                  </div>

                  {/* Clean Unboxed Areas of Understanding Grid (Zero Pills) */}
                  <div className="lg:col-span-6 rounded-xl bg-[#11151C]/60 border border-white/[0.07] p-5 sm:p-6">
                    <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-4">
                      Areas of Focus &amp; Capability
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                      {domain.areas.map((area) => (
                        <li
                          key={area}
                          className="flex items-center gap-2.5 text-sm text-[#F1F3F6]/90 py-1 border-b border-white/[0.05]"
                        >
                          <span
                            className="font-mono-tech text-xs shrink-0"
                            style={{ color: domain.accent }}
                            aria-hidden="true"
                          >
                            /
                          </span>
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Bespoke Interactive Workflow Visualization */}
                <VisualComponent />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
