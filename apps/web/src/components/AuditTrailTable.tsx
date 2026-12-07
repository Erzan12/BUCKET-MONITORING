'use client';

import React from 'react';
import { TransferLogDto } from '@/types/fleetbucket';
import { ConditionPill, StatusBadge } from './StatusBadge';
import { formatDateTime } from '@/lib/csv';

interface AuditTrailTableProps {
  logs: TransferLogDto[];
  onInspectBucket: (bucketId: number) => void;
  onExportCsv: () => void;
}

export function AuditTrailTable({ logs, onInspectBucket, onExportCsv }: AuditTrailTableProps) {
  return (
    <section
      aria-label="Immutable Movement Audit Trail"
      className="rounded-xl bg-panel border border-hullBorder overflow-hidden shadow-xl"
    >
      <div className="px-4 py-3 border-b border-hullBorder flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-bold text-white">Immutable Movement Audit Log</span>
          <span className="ml-2.5 font-mono text-xs text-slate-400">
            {logs.length} permanent records
          </span>
        </div>
        <button
          type="button"
          onClick={onExportCsv}
          className="px-3 py-1.5 rounded-md text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
        >
          Export Audit Log CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-abyss border-b border-hullBorder font-mono text-[11px] uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3">Log #</th>
              <th className="px-4 py-3">Date &amp; Time</th>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Bucket ID</th>
              <th className="px-4 py-3">From Location</th>
              <th className="px-4 py-3">To Location</th>
              <th className="px-4 py-3">Condition</th>
              <th className="px-4 py-3">Status After</th>
              <th className="px-4 py-3">Authorized By &amp; Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hullBorder/70">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-slate-400">
                  No movement logs match the active filter.
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr
                  key={l.id}
                  onClick={() => onInspectBucket(l.bucketId)}
                  className="cursor-pointer hover:bg-panelHover transition"
                >
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">#{l.id}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-300 whitespace-nowrap">
                    {formatDateTime(l.transferDatetime)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-abyss border border-hullBorder text-cyan-300">
                      {l.eventType}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono font-extrabold text-sm text-white">
                    {l.bucketCode}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{l.fromLocationLabel || '—'}</td>
                  <td className="px-4 py-3 font-semibold text-white">{l.toLocationLabel}</td>
                  <td className="px-4 py-3">
                    <ConditionPill condition={l.condition} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={l.statusAfter} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-xs text-slate-100">{l.authorizedBy}</div>
                    {l.remarks && <div className="text-xs text-slate-400 mt-0.5">{l.remarks}</div>}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
