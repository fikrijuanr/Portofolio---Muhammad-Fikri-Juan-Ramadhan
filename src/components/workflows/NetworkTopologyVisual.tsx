import React, { useState } from 'react';
import { Server, Router, Network, Monitor, Activity, Shield } from 'lucide-react';

interface TopologyNode {
  id: string;
  label: string;
  layer: string;
  x: number;
  y: number;
  role: string;
  checks: string[];
  accent: '#8B9CFF' | '#53D6BB';
}

const TOPOLOGY_NODES: TopologyNode[] = [
  {
    id: 'wan',
    label: 'WAN Gateway',
    layer: 'Perimeter · WAN Link',
    x: 100,
    y: 120,
    role: 'Connects internal enterprise networks to external WAN circuits and secures perimeter traffic boundaries.',
    checks: ['Upstream link state & gateway reachability', 'Routing policy & NAT inspection', 'ISP circuit continuity'],
    accent: '#8B9CFF',
  },
  {
    id: 'router',
    label: 'Core Router',
    layer: 'Layer 3 · Routing & TCP/IP',
    x: 250,
    y: 120,
    role: 'Directs IP traffic between internal subnets, branch links, and upstream WAN interfaces.',
    checks: ['Routing table & subnet reachability', 'Inter-VLAN gateway response', 'Packet loss & latency checks'],
    accent: '#8B9CFF',
  },
  {
    id: 'switch',
    label: 'Distribution Switch',
    layer: 'Layer 2 · LAN Switching',
    x: 400,
    y: 120,
    role: 'Aggregates local network segments, isolates departmental traffic, and connects servers and endpoints.',
    checks: ['Port link status & duplex health', 'VLAN trunking & port assignments', 'Broadcast or loop isolation'],
    accent: '#53D6BB',
  },
  {
    id: 'server',
    label: 'Application & ERP Host',
    layer: 'Infrastructure · Core Services',
    x: 545,
    y: 65,
    role: 'Hosts internal business systems such as ERP databases, authentication services, and shared resources.',
    checks: ['Service port availability', 'Host network interface stability', 'Storage & service responsiveness'],
    accent: '#8B9CFF',
  },
  {
    id: 'endpoints',
    label: 'Workstation Endpoints',
    layer: 'Access · User Devices',
    x: 545,
    y: 175,
    role: 'Desktop and operational terminals relying on stable LAN connectivity to access ERP and daily tools.',
    checks: ['DHCP / IP assignment & DNS resolution', 'Physical cabling or wireless link', 'Path tracing to internal hosts'],
    accent: '#53D6BB',
  },
  {
    id: 'noc',
    label: 'NOC Operations Console',
    layer: 'Observability · Incident Triage',
    x: 250,
    y: 235,
    role: 'Observes infrastructure availability, detects connectivity alerts early, and coordinates structured incident troubleshooting.',
    checks: ['Alert verification & false-positive triage', 'Path isolation from endpoint to WAN', 'Availability logging & escalation'],
    accent: '#53D6BB',
  },
];

const CONNECTIONS: [string, string][] = [
  ['wan', 'router'],
  ['router', 'switch'],
  ['switch', 'server'],
  ['switch', 'endpoints'],
  ['router', 'noc'],
  ['switch', 'noc'],
];

export const NetworkTopologyVisual: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('router');
  const [mode, setMode] = useState<'connectivity' | 'incident'>('connectivity');

  const activeNode = TOPOLOGY_NODES.find((n) => n.id === selectedId) || TOPOLOGY_NODES[1];

  const getIcon = (id: string) => {
    switch (id) {
      case 'wan':
        return Shield;
      case 'router':
        return Router;
      case 'switch':
        return Network;
      case 'server':
        return Server;
      case 'endpoints':
        return Monitor;
      default:
        return Activity;
    }
  };

  return (
    <div className="rounded-2xl bg-[#11151C] border border-white/[0.08] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-white/[0.06]">
        <div>
          <span className="font-mono-tech text-[11px] tracking-wider uppercase text-[#53D6BB]">
            Illustrative Network Topology
          </span>
          <h4 className="font-display text-base font-semibold text-[#F1F3F6] mt-1">
            Interactive LAN / WAN &amp; NOC Architecture Map
          </h4>
        </div>

        {/* Mode Toggle */}
        <div
          className="inline-flex items-center p-1 rounded-lg bg-[#090B0F] border border-white/[0.08]"
          role="group"
          aria-label="Topology inspection mode"
        >
          <button
            type="button"
            onClick={() => setMode('connectivity')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'connectivity'
                ? 'bg-[#171C25] text-[#F1F3F6]'
                : 'text-[#9AA4B2] hover:text-[#F1F3F6]'
            }`}
          >
            Normal Path View
          </button>
          <button
            type="button"
            onClick={() => setMode('incident')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'incident'
                ? 'bg-[#171C25] text-[#8B9CFF]'
                : 'text-[#9AA4B2] hover:text-[#F1F3F6]'
            }`}
          >
            Incident Triage Example
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive SVG Topology Canvas */}
        <div className="lg:col-span-7 rounded-xl bg-[#090B0F] border border-white/[0.07] p-4 flex flex-col justify-between">
          <svg
            viewBox="0 0 650 285"
            className="w-full h-auto select-none"
            role="img"
            aria-label="Interactive illustrative network topology connecting WAN Gateway, Core Router, Distribution Switch, ERP Host, Endpoints, and NOC Console"
          >
            {/* Subtle background grid lines */}
            <defs>
              <pattern id="topoGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="rgba(241,243,246,0.035)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="650" height="285" fill="url(#topoGrid)" rx="8" />

            {/* Connection Links */}
            {CONNECTIONS.map(([fromId, toId]) => {
              const from = TOPOLOGY_NODES.find((n) => n.id === fromId)!;
              const to = TOPOLOGY_NODES.find((n) => n.id === toId)!;
              const isHighlighted = selectedId === fromId || selectedId === toId;
              const isIncidentLink =
                mode === 'incident' && fromId === 'switch' && toId === 'endpoints';

              return (
                <g key={`${fromId}-${toId}`}>
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={
                      isIncidentLink
                        ? '#F59E0B'
                        : isHighlighted
                        ? '#8B9CFF'
                        : 'rgba(154,164,178,0.28)'
                    }
                    strokeWidth={isHighlighted || isIncidentLink ? 2.25 : 1.4}
                    strokeDasharray={isIncidentLink ? '6 4' : undefined}
                  />
                </g>
              );
            })}

            {/* Interactive Nodes */}
            {TOPOLOGY_NODES.map((node) => {
              const isSelected = node.id === selectedId;
              const isIncidentTarget = mode === 'incident' && node.id === 'endpoints';
              const strokeColor = isIncidentTarget
                ? '#F59E0B'
                : isSelected
                ? node.accent
                : 'rgba(241,243,246,0.18)';

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => setSelectedId(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(node.id);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Inspect ${node.label}`}
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x="-62"
                    y="-24"
                    width="124"
                    height="48"
                    rx="10"
                    fill={isSelected ? '#171C25' : '#11151C'}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                  <text
                    x="0"
                    y="-2"
                    textAnchor="middle"
                    fill="#F1F3F6"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="Sora, sans-serif"
                  >
                    {node.label}
                  </text>
                  <text
                    x="0"
                    y="13"
                    textAnchor="middle"
                    fill={isIncidentTarget ? '#F59E0B' : '#9AA4B2'}
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {isIncidentTarget
                      ? 'Example Fault Zone'
                      : mode === 'incident' && node.id === 'noc'
                      ? 'Triage Active'
                      : 'Illustrative Node'}
                  </text>
                </g>
              );
            })}
          </svg>

          <p className="font-mono-tech text-[11px] text-[#9AA4B2] mt-3 pt-3 border-t border-white/[0.06]">
            Illustrative portfolio visualization — architectural representation only, not connected to live company infrastructure.
          </p>
        </div>

        {/* Selected Node Details Panel */}
        <div className="lg:col-span-5 rounded-xl bg-[#171C25] border border-white/[0.08] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              {(() => {
                const Icon = getIcon(activeNode.id);
                return (
                  <div className="w-10 h-10 rounded-lg bg-[#090B0F] border border-white/10 flex items-center justify-center text-[#53D6BB]">
                    <Icon className="w-5 h-5" />
                  </div>
                );
              })()}
              <div>
                <span className="font-mono-tech text-[11px] text-[#8B9CFF]">
                  {activeNode.layer}
                </span>
                <h5 className="font-display text-lg font-semibold text-[#F1F3F6]">
                  {activeNode.label}
                </h5>
              </div>
            </div>

            <p className="text-sm text-[#9AA4B2] leading-relaxed mb-5">{activeNode.role}</p>

            <div className="pt-4 border-t border-white/[0.07]">
              <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-2.5">
                Diagnostic &amp; Operational Focus
              </p>
              <ul className="space-y-2">
                {activeNode.checks.map((check) => (
                  <li key={check} className="flex items-start gap-2.5 text-sm text-[#F1F3F6]/90">
                    <span className="font-mono-tech text-xs text-[#53D6BB] mt-0.5">—</span>
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {mode === 'incident' && (
            <div className="mt-5 p-3.5 rounded-lg bg-[#090B0F] border border-[#F59E0B]/35 text-xs text-[#F1F3F6]/85 leading-relaxed">
              <strong className="font-semibold text-[#F59E0B]">Example Triage Scenario:</strong>{' '}
              When endpoints report timeouts while the ERP host remains reachable from the distribution switch, NOC triage isolates the access segment rather than escalating upstream WAN circuits.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
