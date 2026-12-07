'use client';

import React from 'react';
import { BucketStatus, DashboardKpis } from '@/types/fleetbucket';

interface KpiBarProps {
  kpis: DashboardKpis;
  activeStatusFilter: 'ALL' | BucketStatus;
  onSelectStatus: (status: 'ALL' | BucketStatus) => void;
}

export function KpiBar({ kpis, activeStatusFilter, onSelectStatus }: KpiBarProps) {
  const toggle = (target: 'ALL' | BucketStatus) => {
    if (target === 'ALL') {
      onSelectStatus('ALL');
    } else {
      onSelectStatus(activeStatusFilter === target ? 'ALL' : target);
    }
  };

  return (
    <section
      aria-label="Real-Time Fleet Bucket KPIs"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 mb-4"
    >
      {/* 1. Total Buckets */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggle('ALL')}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggle('ALL')}
        className={`relative rounded-xl bg-gradient-to-b from-panel to-deck border p-4 text-left cursor-pointer transition hover:-translate-y-0.5 border-l-4 border-l-slate-400 ${
          activeStatusFilter === 'ALL' ? 'border-hullBorder' : 'border-hullBorder opacity-90'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
            Total Buckets
          </span>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-400/15 text-slate-300">
            ACTIVE ROSTER
          </span>
        </div>
        <div className="font-mono text-3xl font-extrabold text-white tabular-nums">
          {kpis.totalActive}
        </div>
        <div className="mt-1.5 text-xs text-slate-400">
          {kpis.totalCompanies} companies • {kpis.totalVessels} vessels
          {kpis.archivedCount > 0 ? ` (${kpis.archivedCount} archived)` : ''}
        </div>
      </div>

      {/* 2. Deployed on Vessels (Cyan) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggle('DEPLOYED')}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggle('DEPLOYED')}
        className={`relative rounded-xl bg-gradient-to-b from-panel to-deck border p-4 text-left cursor-pointer transition hover:-translate-y-0.5 border-l-4 border-l-cyan-400 ${
          activeStatusFilter === 'DEPLOYED'
            ? 'border-cyan-400 ring-1 ring-cyan-400/50'
            : 'border-hullBorder hover:border-hullBorderStrong'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
            Deployed on Vessels
          </span>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
            ONBOARD
          </span>
        </div>
        <div className="font-mono text-3xl font-extrabold text-cyan-300 tabular-nums">
          {kpis.deployed}
        </div>
        <div className="mt-1.5 text-xs text-slate-400">
          Assigned across {kpis.activeVesselsWithBuckets} of {kpis.totalVessels} vessels
        </div>
      </div>

      {/* 3. Available in Yard (Emerald) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggle('AVAILABLE')}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggle('AVAILABLE')}
        className={`relative rounded-xl bg-gradient-to-b from-panel to-deck border p-4 text-left cursor-pointer transition hover:-translate-y-0.5 border-l-4 border-l-emerald-400 ${
          activeStatusFilter === 'AVAILABLE'
            ? 'border-emerald-400 ring-1 ring-emerald-400/50'
            : 'border-hullBorder hover:border-hullBorderStrong'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
            Available in Yard
          </span>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
            STANDBY READY
          </span>
        </div>
        <div className="font-mono text-3xl font-extrabold text-emerald-300 tabular-nums">
          {kpis.available}
        </div>
        <div className="mt-1.5 text-xs text-slate-400">Staged in Main Yard / Warehouse</div>
      </div>

      {/* 4. Under Maintenance (Amber) + Damaged/Condemned (Rose) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggle('MAINTENANCE')}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggle('MAINTENANCE')}
        className={`relative rounded-xl bg-gradient-to-b from-panel to-deck border p-4 text-left cursor-pointer transition hover:-translate-y-0.5 border-l-4 border-l-amber-400 ${
          activeStatusFilter === 'MAINTENANCE' || activeStatusFilter === 'DAMAGED'
            ? 'border-amber-400 ring-1 ring-amber-400/50'
            : 'border-hullBorder hover:border-hullBorderStrong'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
            Under Maintenance
          </span>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">
            REPAIR BAY
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-3xl font-extrabold text-amber-300 tabular-nums">
            {kpis.maintenance}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggle('DAMAGED');
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold border transition ${
              activeStatusFilter === 'DAMAGED'
                ? 'bg-rose-500/30 border-rose-300 text-rose-200'
                : 'bg-rose-500/15 border-rose-400/40 text-rose-300 hover:bg-rose-500/25'
            }`}
            title="Filter Damaged / Condemned Buckets"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            {kpis.damaged} Damaged
          </button>
        </div>
        <div className="mt-1.5 text-xs text-slate-400">Repair overhaul &amp; quarantine</div>
      </div>
    </section>
  );
}
