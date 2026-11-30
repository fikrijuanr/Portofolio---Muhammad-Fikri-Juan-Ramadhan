import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface EcosystemNode {
  id: 'erp' | 'support' | 'network' | 'ai';
  code: string;
  label: string;
  shortTitle: string;
  purpose: string;
  capabilities: string[];
  relationships: {
    target: string;
    detail: string;
  }[];
  accent: '#8B9CFF' | '#53D6BB';
  cx: number;
  cy: number;
}

const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    id: 'erp',
    code: '01',
    label: 'ERP',
    shortTitle: 'Enterprise Business Processes',
    purpose: 'Understands business processes and enterprise operations across departments.',
    capabilities: [
      'Purchase Order (PO) & procurement flow tracking',
      'Inventory & stock monitoring coordination',
      'Accounting process alignment & ERP user troubleshooting',
    ],
    relationships: [
      {
        target: 'IT Support',
        detail: 'Translates business workflow errors into actionable user support and system troubleshooting.',
      },
      {
        target: 'Network & NOC',
        detail: 'Relies on stable LAN/WAN connectivity and server availability so ERP transactions never stall.',
      },
      {
        target: 'AI Development',
        detail: 'Inspires practical web utilities and intake helpers that remove repetitive operational friction.',
      },
    ],
    accent: '#8B9CFF',
    cx: 185,
    cy: 95,
  },
  {
    id: 'support',
    code: '02',
    label: 'IT SUPPORT',
    shortTitle: 'Users & System Continuity',
    purpose: 'Helps users and systems operate effectively every day.',
    capabilities: [
      'Hardware, software, and workstation troubleshooting',
      'Direct ERP user assistance & operational problem resolution',
      'Preventive IT system maintenance',
    ],
    relationships: [
      {
        target: 'ERP',
        detail: 'Supports end users on the front line so purchasing, stock, and accounting tasks stay uninterrupted.',
      },
      {
        target: 'Network & NOC',
        detail: 'Separates endpoint issues from broader network outages and escalates infrastructure events clearly.',
      },
      {
        target: 'AI Development',
        detail: 'Identifies recurring user pain points that can be simplified with small custom digital tools.',
      },
    ],
    accent: '#53D6BB',
    cx: 415,
    cy: 95,
  },
  {
    id: 'network',
    code: '03',
    label: 'NETWORK & NOC',
    shortTitle: 'Connectivity & Availability',
    purpose: 'Supports connectivity, infrastructure, and operational reliability.',
    capabilities: [
      'LAN / WAN and TCP/IP diagnostics & configuration',
      'Network monitoring & incident detection',
      'Infrastructure availability & structured NOC triage',
    ],
    relationships: [
      {
        target: 'ERP',
        detail: 'Keeps internal hosts, branches, and databases reachable for uninterrupted enterprise operations.',
      },
      {
        target: 'IT Support',
        detail: 'Provides visibility into link health so user-facing connectivity problems are isolated rapidly.',
      },
      {
        target: 'AI Development',
        detail: 'Guides clean architectural thinking around structured diagnostics and monitoring helpers.',
      },
    ],
    accent: '#53D6BB',
    cx: 185,
    cy: 265,
  },
  {
    id: 'ai',
    code: '04',
    label: 'AI DEVELOPMENT',
    shortTitle: 'Practical Digital Solutions',
    purpose: 'Explores new ways to build practical digital solutions and tools.',
    capabilities: [
      'AI-assisted coding & rapid web application prototyping',
      'Business tools & responsive web interface development',
      'Workflow automation exploration',
    ],
    relationships: [
      {
        target: 'ERP',
        detail: 'Builds companion checklists, validators, and workflow prototypes grounded in real business processes.',
      },
      {
        target: 'IT Support',
        detail: 'Creates lightweight tools that standardize troubleshooting intake and documentation.',
      },
      {
        target: 'Network & NOC',
        detail: 'Enables interactive visualization and structured operational utilities.',
      },
    ],
    accent: '#8B9CFF',
    cx: 415,
    cy: 265,
  },
];

export const EcosystemSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<EcosystemNode['id']>('erp');
  const active = ECOSYSTEM_NODES.find((n) => n.id === selectedId) || ECOSYSTEM_NODES[0];

  return (
    <section
      id="ecosystem"
      className="py-20 sm:py-28 bg-[#11151C]/55 border-b border-white/[0.06]"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <p className="font-mono-tech text-xs tracking-[0.16em] uppercase text-[#53D6BB] mb-3">
            How My Skills Connect
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F3F6] mb-4">
            ONE IT ECOSYSTEM.
          </h2>
          <p className="text-[15px] sm:text-base text-[#9AA4B2] leading-relaxed">
            Enterprise technology works best when business workflows, user support, network infrastructure, and digital tools reinforce each other. Select any domain below to inspect its role and cross-domain connections.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Ecosystem Map */}
          <div className="lg:col-span-6 rounded-2xl bg-[#090B0F] border border-white/[0.08] p-5 sm:p-6 flex flex-col justify-between">
            <svg
              viewBox="0 0 600 360"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Interactive IT Ecosystem diagram connecting ERP, IT Support, Network & NOC, and AI Development"
            >
              {/* All-to-all connection mesh */}
              {ECOSYSTEM_NODES.map((a, i) =>
                ECOSYSTEM_NODES.slice(i + 1).map((b) => {
                  const isConnectedToActive = a.id === selectedId || b.id === selectedId;
                  return (
                    <line
                      key={`${a.id}-${b.id}`}
                      x1={a.cx}
                      y1={a.cy}
                      x2={b.cx}
                      y2={b.cy}
                      stroke={isConnectedToActive ? active.accent : 'rgba(154,164,178,0.2)'}
                      strokeWidth={isConnectedToActive ? 2 : 1.1}
                      strokeDasharray={isConnectedToActive ? undefined : '4 4'}
                    />
                  );
                })
              )}

              {/* Central Core Hub */}
              <g transform="translate(300, 180)">
                <circle
                  r="48"
                  fill="#171C25"
                  stroke="rgba(241,243,246,0.18)"
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="-4"
                  textAnchor="middle"
                  fill="#F1F3F6"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="Sora, sans-serif"
                >
                  UNIFIED
                </text>
                <text
                  x="0"
                  y="13"
                  textAnchor="middle"
                  fill="#9AA4B2"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  OPERATIONS
                </text>
              </g>

              {/* Four Domain Interactive Nodes */}
              {ECOSYSTEM_NODES.map((node) => {
                const isSelected = node.id === selectedId;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.cx}, ${node.cy})`}
                    onClick={() => setSelectedId(node.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(node.id);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Select ${node.label} in the ecosystem`}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x="-96"
                      y="-34"
                      width="192"
                      height="68"
                      rx="12"
                      fill={isSelected ? '#171C25' : '#11151C'}
                      stroke={isSelected ? node.accent : 'rgba(241,243,246,0.15)'}
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                    <text
                      x="-76"
                      y="-10"
                      fill={node.accent}
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.code}
                    </text>
                    <text
                      x="0"
                      y="-8"
                      textAnchor="middle"
                      fill="#F1F3F6"
                      fontSize="13"
                      fontWeight="600"
                      fontFamily="Sora, sans-serif"
                    >
                      {node.label}
                    </text>
                    <text
                      x="0"
                      y="14"
                      textAnchor="middle"
                      fill="#9AA4B2"
                      fontSize="10"
                      fontFamily="Inter, sans-serif"
                    >
                      {node.shortTitle}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Quick Keyboard/Touch Domain Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-4 mt-4 border-t border-white/[0.06]">
              {ECOSYSTEM_NODES.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer min-h-[40px] ${
                    node.id === selectedId
                      ? 'bg-[#171C25] text-[#F1F3F6] border border-[#8B9CFF]/55'
                      : 'bg-transparent text-[#9AA4B2] border border-white/[0.06] hover:text-[#F1F3F6]'
                  }`}
                >
                  {node.label}
                </button>
              ))}
            </div>
          </div>

          {/* Domain Purpose, Capabilities & Cross-Domain Relationships */}
          <div className="lg:col-span-6 rounded-2xl bg-[#171C25] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-mono-tech text-xs" style={{ color: active.accent }}>
                  {active.code} · {active.shortTitle}
                </span>
              </div>

              <h3 className="font-display text-2xl font-bold text-[#F1F3F6] mb-3">
                {active.label}
              </h3>

              <p className="text-base text-[#F1F3F6]/90 leading-relaxed mb-6">
                {active.purpose}
              </p>

              <div className="mb-6 pb-6 border-b border-white/[0.08]">
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-3">
                  Related Capabilities
                </p>
                <ul className="space-y-2">
                  {active.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-2.5 text-sm text-[#9AA4B2]">
                      <span
                        className="font-mono-tech text-xs mt-0.5"
                        style={{ color: active.accent }}
                        aria-hidden="true"
                      >
                        —
                      </span>
                      <span className="text-[#F1F3F6]/90">{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-3">
                  Relationship With Other Domains
                </p>
                <div className="space-y-3">
                  {active.relationships.map((rel) => (
                    <div
                      key={rel.target}
                      className="p-3.5 rounded-xl bg-[#090B0F]/70 border border-white/[0.06]"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#F1F3F6] mb-1">
                        <ArrowRight className="w-3.5 h-3.5 text-[#53D6BB]" />
                        <span>Connects with {rel.target}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#9AA4B2] leading-relaxed">
                        {rel.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
