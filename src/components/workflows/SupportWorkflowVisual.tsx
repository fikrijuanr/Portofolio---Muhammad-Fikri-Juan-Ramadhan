import React, { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';

interface SupportStep {
  id: string;
  index: string;
  label: string;
  title: string;
  description: string;
  actions: string[];
}

const SUPPORT_STEPS: SupportStep[] = [
  {
    id: 'detected',
    index: '01',
    label: 'ISSUE DETECTED',
    title: 'Capture Symptom & User Context',
    description:
      'An operational interruption is reported by a user or surfaced during routine system checks—such as an ERP workflow error, hardware issue, or workstation slowdown.',
    actions: [
      'Confirm which department workflow or workstation is affected',
      'Record exact error messages and recent system changes',
      'Assess urgency to operational continuity',
    ],
  },
  {
    id: 'analysis',
    index: '02',
    label: 'ANALYSIS',
    title: 'Separate User, App & System Layers',
    description:
      'Review whether the root issue lies in user permissions, ERP transaction state, local workstation software, hardware health, or underlying connectivity.',
    actions: [
      'Reproduce the issue step-by-step with the user',
      'Check dependent services, credentials, and configuration state',
      'Rule out broader infrastructure vs. single-endpoint causes',
    ],
  },
  {
    id: 'troubleshooting',
    index: '03',
    label: 'TROUBLESHOOTING',
    title: 'Targeted Isolation & Testing',
    description:
      'Apply methodical diagnostic steps to isolate the fault without disrupting unaffected business operations.',
    actions: [
      'Test alternate user sessions or clean configuration profiles',
      'Verify software dependencies, hardware connections, and logs',
      'Escalate infrastructure anomalies cleanly when required',
    ],
  },
  {
    id: 'solution',
    index: '04',
    label: 'SOLUTION',
    title: 'Resolve & Verify Functionality',
    description:
      'Implement the verified fix—whether correcting an ERP operational step, repairing workstation configuration, or replacing faulty hardware.',
    actions: [
      'Confirm the user can complete their task end-to-end',
      'Explain what caused the issue in plain, helpful language',
      'Document resolution notes for recurring reference',
    ],
  },
  {
    id: 'operation',
    index: '05',
    label: 'SYSTEM OPERATION',
    title: 'Preventive Maintenance & Continuity',
    description:
      'Transition back to stable daily operation with preventive checks that reduce repeat friction for business users.',
    actions: [
      'Monitor follow-up stability across affected workflows',
      'Update maintenance checklists or user guidance notes',
      'Keep business teams productive and supported',
    ],
  },
];

export const SupportWorkflowVisual: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = SUPPORT_STEPS[activeIndex];

  return (
    <div className="rounded-2xl bg-[#11151C] border border-white/[0.08] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/[0.06]">
        <div>
          <span className="font-mono-tech text-[11px] tracking-wider uppercase text-[#53D6BB]">
            Interactive Troubleshooting Workflow
          </span>
          <h4 className="font-display text-base font-semibold text-[#F1F3F6] mt-1">
            Structured Problem-Resolution Cycle
          </h4>
        </div>

        <button
          type="button"
          onClick={() => setActiveIndex(0)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090B0F] border border-white/10 text-xs text-[#9AA4B2] hover:text-[#F1F3F6] transition-colors cursor-pointer min-h-[36px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Flow</span>
        </button>
      </div>

      {/* Horizontal 5-Step Pipeline Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 mb-6">
        {SUPPORT_STEPS.map((step, idx) => {
          const isActive = idx === activeIndex;
          const isPassed = idx < activeIndex;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative text-left p-3.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#53D6BB] ${
                isActive
                  ? 'bg-[#171C25] border-[#53D6BB]/70 text-[#F1F3F6]'
                  : isPassed
                  ? 'bg-[#171C25]/50 border-[#53D6BB]/30 text-[#F1F3F6]/85'
                  : 'bg-[#090B0F]/60 border-white/[0.07] text-[#9AA4B2] hover:border-white/20 hover:text-[#F1F3F6]'
              }`}
            >
              <span
                className={`block font-mono-tech text-[11px] mb-1 ${
                  isActive || isPassed ? 'text-[#53D6BB]' : 'text-[#9AA4B2]'
                }`}
              >
                {step.index}
              </span>
              <span className="block font-display text-xs font-semibold leading-snug">
                {step.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Step Detail Card */}
      <div className="rounded-xl bg-[#171C25] border border-white/[0.08] p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6">
            <span className="font-mono-tech text-xs text-[#53D6BB]">
              Step {current.index} · {current.label}
            </span>
            <h5 className="font-display text-xl font-semibold text-[#F1F3F6] mt-1.5 mb-3">
              {current.title}
            </h5>
            <p className="text-sm text-[#9AA4B2] leading-relaxed">{current.description}</p>
          </div>

          <div className="lg:col-span-6 lg:border-l lg:border-white/[0.07] lg:pl-6">
            <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-3">
              Key Operational Checkpoints
            </p>
            <ul className="space-y-2.5">
              {current.actions.map((action) => (
                <li key={action} className="flex items-start gap-2.5 text-sm text-[#F1F3F6]/90">
                  <span className="font-mono-tech text-xs text-[#53D6BB] mt-0.5">—</span>
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-3">
          <span className="font-mono-tech text-xs text-[#9AA4B2]">
            Stage {activeIndex + 1} of {SUPPORT_STEPS.length}
          </span>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % SUPPORT_STEPS.length)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#53D6BB] text-[#090B0F] text-xs font-semibold hover:bg-[#6BE0C8] transition-colors cursor-pointer min-h-[38px]"
          >
            <span>
              {activeIndex === SUPPORT_STEPS.length - 1 ? 'Restart Cycle' : 'Advance Step'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
