'use client';

import React, { useEffect, useState } from 'react';
import { Anchor, ArrowLeftRight, Building2, Download, Plus } from 'lucide-react';
import { BackendMode } from '@/lib/api';

interface CommandHeaderProps {
  backendMode: BackendMode;
  onOpenRoster: () => void;
  onExportCsv: () => void;
  onNewBucket: () => void;
  onOpenTransfer: () => void;
}

export function CommandHeader({
  backendMode,
  onOpenRoster,
  onExportCsv,
  onNewBucket,
  onOpenTransfer,
}: CommandHeaderProps) {
  const [clock, setClock] = useState<string>('--:--:-- PHT');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const time = now.toLocaleTimeString('en-GB', {
        hour12: false,
        timeZone: 'Asia/Manila',
      });
      const date = now.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        timeZone: 'Asia/Manila',
      });
      setClock(`${date} • ${time} PHT`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-deck/95 backdrop-blur-md border-b border-hullBorder shadow-lg print:hidden">
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500/25 to-emerald-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-[0_0_18px_rgba(6,182,212,0.2)] shrink-0">
            <Anchor className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-wider uppercase text-white">
                FleetBucket
              </h1>
              {backendMode === 'supabase-live' ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                  SUPABASE POSTGRES LIVE
                </span>
              ) : (
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold bg-amber-500/15 border border-amber-400/40 text-amber-300"
                  title="Running local preview dataset — set NEXT_PUBLIC_API_URL to connect NestJS + Supabase Postgres"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  PREVIEW MODE (CONNECT API)
                </span>
              )}
            </div>
            <p className="font-mono text-[11px] text-slate-400 tracking-wide">
              MARITIME COMMAND DECK // BUCKET MONITORING &amp; VESSEL ASSIGNMENT
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="hidden md:block font-mono text-xs text-slate-300 bg-abyss border border-hullBorder px-3 py-1.5 rounded-md tabular-nums">
            {clock}
          </div>

          <button
            type="button"
            onClick={onOpenRoster}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold bg-panel hover:bg-panelHover border border-hullBorder hover:border-hullBorderStrong text-slate-100 transition"
          >
            <Building2 className="w-4 h-4 text-slate-300" />
            <span>Fleet Roster</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold bg-panel hover:bg-panelHover border border-hullBorder hover:border-hullBorderStrong text-slate-100 transition"
          >
            <Download className="w-4 h-4 text-slate-300" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onNewBucket}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Bucket</span>
          </button>

          <button
            type="button"
            onClick={onOpenTransfer}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 border border-cyan-300/60 text-white shadow-[0_2px_14px_rgba(6,182,212,0.3)] transition"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>One-Click Transfer</span>
          </button>
        </div>
      </div>
    </header>
  );
}
