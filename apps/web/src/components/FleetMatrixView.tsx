'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { BucketDto, BucketStatus, CompanyDto, VesselDto } from '@/types/fleetbucket';

interface FleetMatrixViewProps {
  companies: CompanyDto[];
  vessels: VesselDto[];
  buckets: BucketDto[];
  search: string;
  statusFilter: 'ALL' | BucketStatus;
  companyFilter: string;
  onInspectBucket: (bucketId: number) => void;
  onInspectVessel: (vesselId: number) => void;
  onAssignToVessel: (vesselId: number) => void;
  onAssignToShore: (shoreType: 'YARD' | 'REPAIR_BAY') => void;
}

export function FleetMatrixView({
  companies,
  vessels,
  buckets,
  search,
  statusFilter,
  companyFilter,
  onInspectBucket,
  onInspectVessel,
  onAssignToVessel,
  onAssignToShore,
}: FleetMatrixViewProps) {
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});
  const [onlyAssignedVessels, setOnlyAssignedVessels] = useState(false);

  const activeBuckets = buckets.filter((b) => !b.isArchived);
  const q = search.toLowerCase();

  const matchesBucketSearchAndStatus = (b: BucketDto) => {
    if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
    if (!q) return true;
    return [
      b.bucketCode,
      b.serialTag,
      b.bucketType,
      b.currentLocationDisplay,
      b.status,
      b.condition,
      b.notes,
    ]
      .join(' ')
      .toLowerCase()
      .includes(q);
  };

  const yardBuckets = activeBuckets.filter(
    (b) => b.locationType === 'YARD' && matchesBucketSearchAndStatus(b),
  );
  const repairBuckets = activeBuckets.filter(
    (b) => b.locationType === 'REPAIR_BAY' && matchesBucketSearchAndStatus(b),
  );

  const bucketsByVessel = new Map<number, BucketDto[]>();
  for (const b of activeBuckets) {
    if (b.locationType === 'VESSEL' && b.vesselId) {
      const arr = bucketsByVessel.get(b.vesselId) ?? [];
      arr.push(b);
      bucketsByVessel.set(b.vesselId, arr);
    }
  }

  const showShoreStrip =
    companyFilter === 'ALL' || companyFilter === 'YARD' || companyFilter === 'REPAIR_BAY';

  const activeCompanies = companies.filter((c) => !c.isArchived);

  const renderedCompanies = activeCompanies
    .map((comp, idx) => {
      if (companyFilter !== 'ALL') {
        if (companyFilter === 'YARD' || companyFilter === 'REPAIR_BAY') return null;
        if (Number(companyFilter) !== comp.id) return null;
      }

      const compVessels = vessels.filter((v) => v.companyId === comp.id && !v.isArchived);
      const visibleVessels = compVessels.filter((v) => {
        const assigned = bucketsByVessel.get(v.id) ?? [];
        if (onlyAssignedVessels && assigned.length === 0) return false;
        if (statusFilter !== 'ALL') {
          if (statusFilter !== 'DEPLOYED' || assigned.length === 0) return false;
        }
        if (q) {
          const vMatch =
            v.name.toLowerCase().includes(q) ||
            comp.name.toLowerCase().includes(q) ||
            v.callSign.toLowerCase().includes(q) ||
            v.vesselType.toLowerCase().includes(q);
          const bMatch = assigned.some(
            (b) =>
              b.bucketCode.toLowerCase().includes(q) ||
              b.serialTag.toLowerCase().includes(q) ||
              b.bucketType.toLowerCase().includes(q),
          );
          if (!vMatch && !bMatch) return false;
        }
        return true;
      });

      if (visibleVessels.length === 0 && (q || onlyAssignedVessels || statusFilter !== 'ALL')) {
        return null;
      }

      const onboardCount = visibleVessels.reduce(
        (sum, v) => sum + (bucketsByVessel.get(v.id)?.length ?? 0),
        0,
      );

      return { comp, idx, visibleVessels, onboardCount };
    })
    .filter(Boolean) as Array<{
    comp: CompanyDto;
    idx: number;
    visibleVessels: VesselDto[];
    onboardCount: number;
  }>;

  const totalShownVessels = renderedCompanies.reduce((s, r) => s + r.visibleVessels.length, 0);
  const totalShownDeployed = renderedCompanies.reduce((s, r) => s + r.onboardCount, 0);

  const chipColor = (st: BucketStatus) => {
    switch (st) {
      case 'DEPLOYED':
        return 'border-cyan-400/45 text-cyan-300 bg-cyan-500/10 hover:border-cyan-300';
      case 'AVAILABLE':
        return 'border-emerald-400/45 text-emerald-300 bg-emerald-500/10 hover:border-emerald-300';
      case 'MAINTENANCE':
        return 'border-amber-400/45 text-amber-300 bg-amber-500/10 hover:border-amber-300';
      case 'DAMAGED':
        return 'border-rose-400/45 text-rose-300 bg-rose-500/15 hover:border-rose-300';
    }
  };

  return (
    <section aria-label="Fleet Matrix View">
      {/* Shore Facilities Overview Strip */}
      {showShoreStrip && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 mb-4">
          <div className="rounded-xl bg-panel border border-hullBorder border-l-4 border-l-emerald-400 p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2 font-bold text-white">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Main Yard / Warehouse</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-abyss border border-hullBorder text-slate-300">
                  {yardBuckets.length} Buckets
                </span>
              </div>
              <button
                type="button"
                onClick={() => onAssignToShore('YARD')}
                className="px-2.5 py-1 rounded text-xs font-semibold bg-deck hover:bg-panelHover border border-hullBorder text-slate-200"
              >
                + Return to Yard
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {yardBuckets.length > 0 ? (
                yardBuckets.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onInspectBucket(b.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border font-mono text-xs font-bold transition ${chipColor(
                      b.status,
                    )}`}
                  >
                    <span>{b.bucketCode}</span>
                    <span className="opacity-75 font-normal">{b.capacityM3}m³</span>
                  </button>
                ))
              ) : (
                <span className="text-xs italic text-slate-500">No matching buckets in Main Yard</span>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-panel border border-hullBorder border-l-4 border-l-amber-400 p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2 font-bold text-white">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Repair Bay / Maintenance</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-abyss border border-hullBorder text-slate-300">
                  {repairBuckets.length} Buckets
                </span>
              </div>
              <button
                type="button"
                onClick={() => onAssignToShore('REPAIR_BAY')}
                className="px-2.5 py-1 rounded text-xs font-semibold bg-deck hover:bg-panelHover border border-hullBorder text-slate-200"
              >
                + Send to Repair
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {repairBuckets.length > 0 ? (
                repairBuckets.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onInspectBucket(b.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border font-mono text-xs font-bold transition ${chipColor(
                      b.status,
                    )}`}
                  >
                    <span>{b.bucketCode}</span>
                    <span className="opacity-75 font-normal">{b.condition}</span>
                  </button>
                ))
              ) : (
                <span className="text-xs italic text-slate-500">No matching buckets in Repair Bay</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Matrix Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <div className="font-mono text-xs text-slate-400">
          Showing {renderedCompanies.length} shipping companies • {totalShownVessels} vessels •{' '}
          {totalShownDeployed} buckets onboard
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-panel border border-hullBorder text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyAssignedVessels}
              onChange={(e) => setOnlyAssignedVessels(e.target.checked)}
              className="accent-cyan-400"
            />
            <span>Only Vessels Carrying Buckets</span>
          </label>
          <button
            type="button"
            onClick={() => setCollapsed({})}
            className="px-2.5 py-1.5 rounded-md text-xs font-semibold bg-panel hover:bg-panelHover border border-hullBorder text-slate-200"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={() => {
              const all: Record<number, boolean> = {};
              companies.forEach((c) => {
                all[c.id] = true;
              });
              setCollapsed(all);
            }}
            className="px-2.5 py-1.5 rounded-md text-xs font-semibold bg-panel hover:bg-panelHover border border-hullBorder text-slate-200"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Collapsible Shipping Company Cards */}
      {renderedCompanies.length === 0 ? (
        <div className="rounded-xl bg-panel border border-hullBorder p-10 text-center text-slate-400">
          No shipping companies or vessels match your active filters.
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {renderedCompanies.map(({ comp, idx, visibleVessels, onboardCount }) => {
            const isExpanded = !collapsed[comp.id];

            return (
              <article
                key={comp.id}
                className={`rounded-xl bg-panel border overflow-hidden transition ${
                  onboardCount > 0 ? 'border-cyan-400/30' : 'border-hullBorder'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setCollapsed((prev) => ({ ...prev, [comp.id]: !prev[comp.id] }))
                  }
                  aria-expanded={isExpanded}
                  className="w-full px-4 py-3.5 bg-gradient-to-r from-panelElevated/90 to-panel hover:bg-panelHover flex flex-wrap items-center justify-between gap-3 text-left border-b border-hullBorder/60"
                >
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-abyss border border-hullBorder text-cyan-300">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[15px] font-bold text-white">{comp.name}</span>
                    <span className="font-mono text-xs text-slate-500">[{comp.code}]</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-abyss border border-hullBorder text-slate-300">
                      {visibleVessels.length}{' '}
                      {visibleVessels.length === 1 ? 'Vessel' : 'Vessels'}
                    </span>
                    <span
                      className={`font-mono text-xs px-2.5 py-0.5 rounded-full border ${
                        onboardCount > 0
                          ? 'bg-cyan-500/15 border-cyan-400/45 text-cyan-300 font-bold'
                          : 'bg-abyss border-hullBorder text-slate-400'
                      }`}
                    >
                      {onboardCount} {onboardCount === 1 ? 'Bucket' : 'Buckets'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 bg-abyss/45">
                    {visibleVessels.map((vessel) => {
                      const assigned = bucketsByVessel.get(vessel.id) ?? [];
                      const count = assigned.length;

                      return (
                        <div
                          key={vessel.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => onInspectVessel(vessel.id)}
                          onKeyDown={(e) =>
                            (e.key === 'Enter' || e.key === ' ') && onInspectVessel(vessel.id)
                          }
                          className={`rounded-lg p-3 border flex flex-col justify-between gap-2.5 cursor-pointer transition hover:-translate-y-0.5 ${
                            count > 0
                              ? 'bg-gradient-to-b from-cyan-500/[0.08] to-deck border-cyan-400/40 hover:border-cyan-300'
                              : 'bg-deck border-hullBorder hover:border-hullBorderStrong'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-sm text-slate-100 leading-snug">
                                {vessel.name}
                              </div>
                              <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                                {vessel.vesselType}
                                {vessel.callSign ? ` • ${vessel.callSign}` : ''}
                              </div>
                            </div>

                            <span
                              title={`${count} bucket(s) assigned`}
                              className={`min-w-[28px] h-6 px-2 rounded-full font-mono text-xs font-extrabold inline-flex items-center justify-center border shrink-0 ${
                                count > 0
                                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.25)]'
                                  : 'bg-abyss border-hullBorder text-slate-500'
                              }`}
                            >
                              {count}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 min-h-[26px]">
                            <div className="flex flex-wrap gap-1.5">
                              {count > 0 ? (
                                assigned.map((b) => (
                                  <button
                                    key={b.id}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onInspectBucket(b.id);
                                    }}
                                    className="px-2 py-0.5 rounded font-mono text-[11px] font-bold bg-cyan-500/15 border border-cyan-400/45 text-cyan-300 hover:border-cyan-200"
                                    title={`Inspect ${b.bucketCode} (${b.capacityM3}m³)`}
                                  >
                                    {b.bucketCode}
                                  </button>
                                ))
                              ) : (
                                <span className="text-[11px] italic text-slate-500">
                                  No buckets onboard
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAssignToVessel(vessel.id);
                              }}
                              className="px-2 py-0.5 rounded font-mono text-[11px] bg-panel hover:bg-panelHover border border-hullBorder hover:border-cyan-400 text-slate-300 hover:text-cyan-300 shrink-0"
                            >
                              + Assign
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
