'use client';

import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Edit3, QrCode } from 'lucide-react';
import { BucketDto } from '@/types/fleetbucket';
import { ConditionPill, StatusBadge } from './StatusBadge';
import { formatDateTime } from '@/lib/csv';

type SortField =
  | 'bucketCode'
  | 'bucketType'
  | 'currentLocationDisplay'
  | 'condition'
  | 'status'
  | 'updatedAt';

interface MasterInventoryTableProps {
  buckets: BucketDto[];
  showArchived: boolean;
  onToggleShowArchived: (val: boolean) => void;
  onInspectBucket: (bucketId: number) => void;
  onTransferBucket: (bucketId: number) => void;
  onQrBucket: (bucketId: number) => void;
  onEditBucket: (bucketId: number) => void;
  onExportCsv: () => void;
}

export function MasterInventoryTable({
  buckets,
  showArchived,
  onToggleShowArchived,
  onInspectBucket,
  onTransferBucket,
  onQrBucket,
  onEditBucket,
  onExportCsv,
}: MasterInventoryTableProps) {
  const [sortField, setSortField] = useState<SortField>('bucketCode');
  const [sortAsc, setSortAsc] = useState(true);

  const sortedBuckets = useMemo(() => {
    const dir = sortAsc ? 1 : -1;
    return [...buckets].sort((a, b) => {
      const va = String(a[sortField] ?? '');
      const vb = String(b[sortField] ?? '');
      return va.localeCompare(vb, undefined, { numeric: true, sensitivity: 'base' }) * dir;
    });
  }, [buckets, sortField, sortAsc]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const sortArrow = (field: SortField) => {
    if (sortField !== field) return null;
    return <span className="ml-1 text-cyan-300">{sortAsc ? '▲' : '▼'}</span>;
  };

  return (
    <section aria-label="Master Inventory Table" className="rounded-xl bg-panel border border-hullBorder overflow-hidden shadow-xl">
      <div className="px-4 py-3 border-b border-hullBorder flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs text-slate-400">
          {sortedBuckets.length} {sortedBuckets.length === 1 ? 'bucket' : 'buckets'} matching filters
        </span>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-deck border border-hullBorder text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => onToggleShowArchived(e.target.checked)}
              className="accent-cyan-400"
            />
            <span>Show Archived</span>
          </label>
          <button
            type="button"
            onClick={onExportCsv}
            className="px-3 py-1.5 rounded-md text-xs font-semibold bg-deck hover:bg-panelHover border border-hullBorder text-slate-200"
          >
            Export Filtered CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-abyss border-b border-hullBorder font-mono text-[11px] uppercase tracking-wider text-slate-400">
              <th
                onClick={() => handleSort('bucketCode')}
                className="px-4 py-3 cursor-pointer hover:text-cyan-300 select-none whitespace-nowrap"
              >
                Bucket ID / Tag {sortArrow('bucketCode')}
              </th>
              <th
                onClick={() => handleSort('bucketType')}
                className="px-4 py-3 cursor-pointer hover:text-cyan-300 select-none whitespace-nowrap"
              >
                Type &amp; Specs {sortArrow('bucketType')}
              </th>
              <th
                onClick={() => handleSort('currentLocationDisplay')}
                className="px-4 py-3 cursor-pointer hover:text-cyan-300 select-none whitespace-nowrap"
              >
                Current Location / Vessel {sortArrow('currentLocationDisplay')}
              </th>
              <th
                onClick={() => handleSort('condition')}
                className="px-4 py-3 cursor-pointer hover:text-cyan-300 select-none whitespace-nowrap"
              >
                Condition {sortArrow('condition')}
              </th>
              <th
                onClick={() => handleSort('status')}
                className="px-4 py-3 cursor-pointer hover:text-cyan-300 select-none whitespace-nowrap"
              >
                Status {sortArrow('status')}
              </th>
              <th
                onClick={() => handleSort('updatedAt')}
                className="px-4 py-3 cursor-pointer hover:text-cyan-300 select-none whitespace-nowrap"
              >
                Last Updated {sortArrow('updatedAt')}
              </th>
              <th className="px-4 py-3 whitespace-nowrap">Quick Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hullBorder/70">
            {sortedBuckets.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                  No buckets match the active search or filter criteria.
                </td>
              </tr>
            ) : (
              sortedBuckets.map((b) => (
                <tr
                  key={b.id}
                  onClick={() => onInspectBucket(b.id)}
                  className={`cursor-pointer hover:bg-panelHover transition ${
                    b.isArchived ? 'opacity-55' : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="font-mono font-extrabold text-sm text-white">
                      {b.bucketCode}
                      {b.isArchived ? ' [ARCHIVED]' : ''}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400">{b.serialTag}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-100">{b.bucketType}</div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {b.capacityM3.toFixed(1)} m³ • {b.tareWeightKg.toLocaleString()} kg
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-100">{b.currentLocationDisplay}</div>
                    <div className="text-xs text-slate-400">
                      {b.locationType === 'VESSEL' && b.companyName
                        ? b.companyName
                        : b.locationType === 'REPAIR_BAY'
                          ? 'Shore Maintenance Facility'
                          : 'Shore Yard Facility'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <ConditionPill condition={b.condition} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-300 whitespace-nowrap">
                    {formatDateTime(b.updatedAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="inline-flex items-center gap-1.5">
                      {!b.isArchived && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onTransferBucket(b.id);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
                          title="One-Click Transfer"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                          <span>Transfer</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQrBucket(b.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-semibold bg-deck hover:bg-panelElevated border border-hullBorder text-slate-200"
                        title="Printable QR Asset Tag"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>QR</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditBucket(b.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-semibold bg-deck hover:bg-panelElevated border border-hullBorder text-slate-200"
                        title="Edit Bucket Specs"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
