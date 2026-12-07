'use client';

import React from 'react';
import { BucketStatus } from '@/types/fleetbucket';
import { formatStatusLabel } from '@/lib/csv';

export function StatusBadge({ status }: { status: BucketStatus | string }) {
  const styles: Record<string, string> = {
    DEPLOYED:
      'bg-cyan-500/15 border-cyan-400/45 text-cyan-300',
    AVAILABLE:
      'bg-emerald-500/15 border-emerald-400/45 text-emerald-300',
    MAINTENANCE:
      'bg-amber-500/15 border-amber-400/45 text-amber-300',
    DAMAGED:
      'bg-rose-500/15 border-rose-400/45 text-rose-300',
  };

  const dotStyles: Record<string, string> = {
    DEPLOYED: 'bg-cyan-400 shadow-[0_0_7px_#22d3ee]',
    AVAILABLE: 'bg-emerald-400 shadow-[0_0_7px_#34d399]',
    MAINTENANCE: 'bg-amber-400 shadow-[0_0_7px_#fbbf24]',
    DAMAGED: 'bg-rose-400 shadow-[0_0_7px_#fb7185]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
        styles[status] || styles.AVAILABLE
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotStyles[status] || dotStyles.AVAILABLE}`} />
      {formatStatusLabel(status)}
    </span>
  );
}

export function ConditionPill({ condition }: { condition: string }) {
  const map: Record<string, string> = {
    Good: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    Fair: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
    'Needs Repair': 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    Damaged: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  };

  return (
    <span
      className={`inline-block px-2 py-0.5 rounded border text-xs font-semibold ${
        map[condition] || 'bg-slate-800 text-slate-300 border-slate-700'
      }`}
    >
      {condition}
    </span>
  );
}
