import React, { useState } from 'react';
import { ArrowDown, ArrowRight, CheckCircle2 } from 'lucide-react';

interface ErpStage {
  id: string;
  step: string;
  label: string;
  department: string;
  summary: string;
  operationalFocus: string;
  handoff: string;
}

const ERP_STAGES: ErpStage[] = [
  {
    id: 'purchasing',
    step: '01',
    label: 'PURCHASING',
    department: 'Procurement & Requisition',
    summary:
      'Internal departments identify operational material or service needs, review vendor options, and initiate purchase requests within the ERP system.',
    operationalFocus:
      'Verifying item codes, supplier records, and request approvals before formal commitments are issued.',
    handoff: 'Approved request generates a Purchase Order draft.',
  },
  {
    id: 'po',
    step: '02',
    label: 'PURCHASE ORDER',
    department: 'Order Commitment & Tracking',
    summary:
      'A formal Purchase Order (PO) establishes agreed quantities, pricing, delivery schedules, and supplier terms as an auditable ERP record.',
    operationalFocus:
      'Supporting users with PO status tracking, quantity adjustments, and resolving approval or line-item discrepancies.',
    handoff: 'Incoming supplier delivery triggers Inventory receiving against the PO.',
  },
  {
    id: 'inventory',
    step: '03',
    label: 'INVENTORY',
    department: 'Stock Monitoring & Warehouse Flow',
    summary:
      'Received items are recorded into warehouse locations, updating live stock quantities, movement histories, and availability levels.',
    operationalFocus:
      'Assisting with stock balance checks, receiving verification, and troubleshooting inventory count or movement mismatches.',
    handoff: 'Validated goods receipt enables Accounting invoice matching.',
  },
  {
    id: 'accounting',
    step: '04',
    label: 'ACCOUNTING',
    department: 'Financial Alignment & Ledger Flow',
    summary:
      'Supplier invoices are matched against the Purchase Order and Inventory receipt so payables, cost allocations, and operational records stay consistent.',
    operationalFocus:
      'Helping bridge operational data from purchasing and warehouse teams so financial postings reflect actual activity.',
    handoff: 'Completed transaction closes the operational cycle cleanly.',
  },
];

export const ErpWorkflowVisual: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('purchasing');
  const activeStage = ERP_STAGES.find((s) => s.id === selectedId) || ERP_STAGES[0];
  const activeIndex = ERP_STAGES.findIndex((s) => s.id === selectedId);

  return (
    <div className="rounded-2xl bg-[#11151C] border border-white/[0.08] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/[0.06]">
        <div>
          <span className="font-mono-tech text-[11px] tracking-wider uppercase text-[#8B9CFF]">
            Interactive Business Workflow
          </span>
          <h4 className="font-display text-base font-semibold text-[#F1F3F6] mt-1">
            Cross-Department ERP Process Chain
          </h4>
        </div>
        <span className="font-mono-tech text-xs text-[#9AA4B2]">
          Stage {activeStage.step} / 04
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Vertical / Horizontal Flow Steps */}
        <div className="lg:col-span-5 flex flex-col items-stretch">
          {ERP_STAGES.map((stage, idx) => {
            const isActive = stage.id === selectedId;
            const isCompleted = idx < activeIndex;
            return (
              <React.Fragment key={stage.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(stage.id)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B9CFF] ${
                    isActive
                      ? 'bg-[#171C25] border-[#8B9CFF]/70 text-[#F1F3F6]'
                      : 'bg-[#090B0F]/60 border-white/[0.07] text-[#9AA4B2] hover:border-white/20 hover:text-[#F1F3F6]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono-tech text-xs ${
                          isActive
                            ? 'text-[#8B9CFF]'
                            : isCompleted
                            ? 'text-[#53D6BB]'
                            : 'text-[#9AA4B2]'
                        }`}
                      >
                        {stage.step}
                      </span>
                      <span className="font-display text-sm font-semibold tracking-wide">
                        {stage.label}
                      </span>
                    </div>
                    {isActive ? (
                      <ArrowRight className="w-4 h-4 text-[#8B9CFF]" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-[#53D6BB]" />
                    ) : null}
                  </div>
                  <p className="text-xs text-[#9AA4B2] mt-1 pl-7">{stage.department}</p>
                </button>

                {idx < ERP_STAGES.length - 1 && (
                  <div className="flex justify-center py-1.5" aria-hidden="true">
                    <ArrowDown
                      className={`w-4 h-4 ${
                        idx < activeIndex ? 'text-[#53D6BB]' : 'text-white/20'
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Active Stage Operational Explanation */}
        <div className="lg:col-span-7 rounded-xl bg-[#171C25] border border-white/[0.08] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="font-mono-tech text-xs text-[#53D6BB]">
              {activeStage.step} · {activeStage.department}
            </span>
          </div>

          <h5 className="font-display text-xl font-semibold text-[#F1F3F6] mb-3">
            {activeStage.label}
          </h5>

          <p className="text-sm text-[#F1F3F6]/90 leading-relaxed mb-5">
            {activeStage.summary}
          </p>

          <div className="space-y-4 pt-4 border-t border-white/[0.07]">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-1">
                Operational &amp; Support Focus
              </p>
              <p className="text-sm text-[#9AA4B2] leading-relaxed">
                {activeStage.operationalFocus}
              </p>
            </div>

            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2] mb-1">
                System Handoff
              </p>
              <p className="text-sm text-[#8B9CFF] leading-relaxed">{activeStage.handoff}</p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const prevIdx = (activeIndex - 1 + ERP_STAGES.length) % ERP_STAGES.length;
                setSelectedId(ERP_STAGES[prevIdx].id);
              }}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#090B0F] border border-white/10 text-[#9AA4B2] hover:text-[#F1F3F6] hover:border-white/25 transition-colors cursor-pointer min-h-[38px]"
            >
              Previous Stage
            </button>
            <button
              type="button"
              onClick={() => {
                const nextIdx = (activeIndex + 1) % ERP_STAGES.length;
                setSelectedId(ERP_STAGES[nextIdx].id);
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#8B9CFF] text-[#090B0F] hover:bg-[#9FADFF] transition-colors cursor-pointer min-h-[38px]"
            >
              Next Stage
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
