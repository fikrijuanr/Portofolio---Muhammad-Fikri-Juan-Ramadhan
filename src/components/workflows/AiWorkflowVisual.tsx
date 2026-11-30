import React, { useState } from 'react';
import { Code2, Layers, CheckSquare, Sparkles, ArrowRight } from 'lucide-react';

interface AiStage {
  id: string;
  step: string;
  label: string;
  headline: string;
  explanation: string;
  previewTitle: string;
  previewItems: { label: string; value: string }[];
  previewStatus: string;
}

const AI_STAGES: AiStage[] = [
  {
    id: 'idea',
    step: '01',
    label: 'IDEA',
    headline: 'Identify an Operational Friction Point',
    explanation:
      'Start from a real daily IT or ERP pain point—such as standardizing intake details before a support ticket is escalated or checking PO readiness.',
    previewTitle: 'Problem Brief: Support & ERP Intake Helper',
    previewItems: [
      { label: 'Goal', value: 'Reduce back-and-forth on incomplete support requests' },
      { label: 'Target Users', value: 'Internal ERP & operations staff' },
      { label: 'Scope', value: 'Lightweight browser utility' },
    ],
    previewStatus: 'Concept Defined',
  },
  {
    id: 'ai-dev',
    step: '02',
    label: 'AI-ASSISTED DEVELOPMENT',
    headline: 'Accelerate Structure & Interface Drafting',
    explanation:
      'Use AI coding tools to rapidly scaffold React components, form validation logic, and clean TypeScript interfaces while reviewing every line for accuracy.',
    previewTitle: 'AI-Assisted Component & Logic Draft',
    previewItems: [
      { label: 'UI Structure', value: 'Categorized issue type + department selector' },
      { label: 'Validation', value: 'Required PO number / device ID prompts' },
      { label: 'Format Output', value: 'Clean structured summary ready for IT triage' },
    ],
    previewStatus: 'Code Scaffolding',
  },
  {
    id: 'prototype',
    step: '03',
    label: 'APPLICATION PROTOTYPE',
    headline: 'Interactive Web Interface Preview',
    explanation:
      'Assemble a functional prototype in the browser so stakeholders can click through the workflow immediately instead of reading static specifications.',
    previewTitle: 'Interactive Prototype: Triage Formatter',
    previewItems: [
      { label: 'Department', value: 'Procurement / Warehouse' },
      { label: 'Category', value: 'ERP PO Approval Sync' },
      { label: 'Generated Summary', value: 'Ready for structured IT review' },
    ],
    previewStatus: 'Interactive Prototype',
  },
  {
    id: 'testing',
    step: '04',
    label: 'TESTING',
    headline: 'Validate Edge Cases & Usability',
    explanation:
      'Test responsive layouts, input validation, error handling, and real user clarity to ensure the tool works reliably outside ideal scenarios.',
    previewTitle: 'Verification Checklist',
    previewItems: [
      { label: 'Mobile & Desktop', value: 'Responsive layout verified' },
      { label: 'Empty / Invalid States', value: 'Clear inline guidance' },
      { label: 'Copy / Export', value: 'One-click structured output verified' },
    ],
    previewStatus: 'Verified Behavior',
  },
  {
    id: 'solution',
    step: '05',
    label: 'WORKING SOLUTION',
    headline: 'Deploy Practical Digital Tool',
    explanation:
      'Publish a clean, usable web tool that turns operational understanding into tangible software value without over-engineering.',
    previewTitle: 'Ready for Operational Use',
    previewItems: [
      { label: 'Delivery', value: 'Public or internal web deployment' },
      { label: 'Maintenance', value: 'Modular config for quick iteration' },
      { label: 'Outcome', value: 'Faster, clearer operational communication' },
    ],
    previewStatus: 'Functional Solution',
  },
];

export const AiWorkflowVisual: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(2);
  const current = AI_STAGES[activeIdx];

  return (
    <div className="rounded-2xl bg-[#11151C] border border-white/[0.08] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/[0.06]">
        <div>
          <span className="font-mono-tech text-[11px] tracking-wider uppercase text-[#8B9CFF]">
            Interactive Development Workflow
          </span>
          <h4 className="font-display text-base font-semibold text-[#F1F3F6] mt-1">
            From Operational Idea to Working Application
          </h4>
        </div>
        <span className="font-mono-tech text-xs text-[#9AA4B2]">
          Stage {current.step} / 05
        </span>
      </div>

      {/* 5-Stage Horizontal Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 mb-6">
        {AI_STAGES.map((stage, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B9CFF] ${
                isActive
                  ? 'bg-[#171C25] border-[#8B9CFF]/70 text-[#F1F3F6]'
                  : 'bg-[#090B0F]/60 border-white/[0.07] text-[#9AA4B2] hover:border-white/20 hover:text-[#F1F3F6]'
              }`}
            >
              <span
                className={`block font-mono-tech text-[11px] mb-1 ${
                  isActive ? 'text-[#8B9CFF]' : 'text-[#9AA4B2]'
                }`}
              >
                {stage.step}
              </span>
              <span className="block font-display text-xs font-semibold leading-snug">
                {stage.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Explanation + Interactive Application Preview Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-xl bg-[#171C25] border border-white/[0.08] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <span className="font-mono-tech text-xs text-[#8B9CFF]">
              {current.step} · {current.label}
            </span>
            <h5 className="font-display text-xl font-semibold text-[#F1F3F6] mt-1.5 mb-3">
              {current.headline}
            </h5>
            <p className="text-sm text-[#9AA4B2] leading-relaxed">{current.explanation}</p>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveIdx((p) => (p - 1 + AI_STAGES.length) % AI_STAGES.length)}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#090B0F] border border-white/10 text-[#9AA4B2] hover:text-[#F1F3F6] transition-colors cursor-pointer min-h-[38px]"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setActiveIdx((p) => (p + 1) % AI_STAGES.length)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#8B9CFF] text-[#090B0F] hover:bg-[#9FADFF] transition-colors cursor-pointer min-h-[38px]"
            >
              <span>Next Stage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Visual Application Prototype Preview Pane */}
        <div className="lg:col-span-6 rounded-xl bg-[#090B0F] border border-white/[0.08] overflow-hidden flex flex-col">
          {/* Clean Window Chrome */}
          <div className="px-4 py-3 bg-[#171C25]/80 border-b border-white/[0.07] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#F1F3F6]">
              {activeIdx === 1 ? (
                <Code2 className="w-4 h-4 text-[#8B9CFF]" />
              ) : activeIdx === 2 ? (
                <Layers className="w-4 h-4 text-[#53D6BB]" />
              ) : activeIdx === 3 ? (
                <CheckSquare className="w-4 h-4 text-[#53D6BB]" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#8B9CFF]" />
              )}
              <span className="truncate">{current.previewTitle}</span>
            </div>
            <span className="font-mono-tech text-[11px] text-[#53D6BB] shrink-0">
              {current.previewStatus}
            </span>
          </div>

          {/* Preview Body */}
          <div className="p-5 space-y-3 flex-1 flex flex-col justify-center">
            {current.previewItems.map((item) => (
              <div
                key={item.label}
                className="p-3.5 rounded-lg bg-[#11151C] border border-white/[0.06] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5"
              >
                <span className="font-mono-tech text-xs text-[#9AA4B2]">{item.label}</span>
                <span className="text-xs sm:text-sm font-medium text-[#F1F3F6] sm:text-right">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
