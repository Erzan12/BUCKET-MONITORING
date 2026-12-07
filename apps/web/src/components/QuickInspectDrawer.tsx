'use client';

import React from 'react';
import { ArrowLeftRight, Archive, Edit3, Plus, QrCode, X } from 'lucide-react';
import { BucketDetailsResponse, VesselDetailsResponse } from '@/types/fleetbucket';
import { ConditionPill, StatusBadge } from './StatusBadge';
import { QrCodeSvg } from './QrCodeSvg';
import { formatDateTime } from '@/lib/csv';

interface QuickInspectDrawerProps {
  open: boolean;
  mode: 'bucket' | 'vessel' | null;
  bucketData: BucketDetailsResponse | null;
  vesselData: VesselDetailsResponse | null;
  onClose: () => void;
  onInspectBucket: (bucketId: number) => void;
  onInspectVessel: (vesselId: number) => void;
  onTransferBucket: (bucketId: number) => void;
  onAssignToVessel: (vesselId: number) => void;
  onQrBucket: (bucketId: number) => void;
  onEditBucket: (bucketId: number) => void;
  onToggleArchiveBucket: (bucketId: number, archive: boolean) => void;
}

export function QuickInspectDrawer({
  open,
  mode,
  bucketData,
  vesselData,
  onClose,
  onInspectBucket,
  onInspectVessel,
  onTransferBucket,
  onAssignToVessel,
  onQrBucket,
  onEditBucket,
  onToggleArchiveBucket,
}: QuickInspectDrawerProps) {
  if (!open || !mode) return null;

  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://fleetbucket.vercel.app';

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm print:hidden"
      />
      <aside
        aria-label="Quick-Inspect Slide-Over Panel"
        className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[540px] bg-deck border-l border-hullBorderStrong shadow-2xl flex flex-col print:hidden"
      >
        {mode === 'bucket' && bucketData && (
          <>
            {/* Bucket Drawer Header */}
            <div className="px-5 py-4 bg-panel border-b border-hullBorder flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <StatusBadge status={bucketData.bucket.status} />
                  {bucketData.bucket.isArchived && (
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-400/40">
                      ARCHIVED
                    </span>
                  )}
                </div>
                <h2 className="font-mono text-2xl font-extrabold text-white">
                  {bucketData.bucket.bucketCode}
                </h2>
                <p className="font-mono text-xs text-slate-400 mt-0.5">
                  {bucketData.bucket.serialTag} • {bucketData.bucket.bucketType}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Inspector"
                className="p-1.5 rounded-md bg-deck hover:bg-panelHover border border-hullBorder text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bucket Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2">
                {!bucketData.bucket.isArchived && (
                  <button
                    type="button"
                    onClick={() => onTransferBucket(bucketData.bucket.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>Transfer Bucket</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onQrBucket(bucketData.bucket.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-panel hover:bg-panelHover border border-hullBorder text-slate-200"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Print QR Tag</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditBucket(bucketData.bucket.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-panel hover:bg-panelHover border border-hullBorder text-slate-200"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Specs</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onToggleArchiveBucket(bucketData.bucket.id, !bucketData.bucket.isArchived)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-300"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>{bucketData.bucket.isArchived ? 'Restore' : 'Archive'}</span>
                </button>
              </div>

              {/* Current Active Assignment */}
              <div className="rounded-xl bg-panel border border-hullBorder p-4">
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-2">
                  <span>Current Active Assignment</span>
                  <span className="text-cyan-400">SINGLE-LOCATION VERIFIED</span>
                </div>
                {bucketData.bucket.locationType === 'VESSEL' && bucketData.bucket.vesselId ? (
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <div className="text-base font-bold text-cyan-300">
                        {bucketData.bucket.vesselName}
                      </div>
                      <div className="text-xs text-slate-300">{bucketData.bucket.companyName}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectVessel(bucketData.bucket.vesselId!)}
                      className="px-2.5 py-1.5 rounded text-xs font-semibold bg-deck hover:bg-panelHover border border-hullBorder text-slate-200"
                    >
                      Inspect Vessel &rarr;
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="text-base font-bold text-white">
                      {bucketData.bucket.currentLocationDisplay}
                    </div>
                    <div className="text-xs text-slate-400">Shore Facility Assignment</div>
                  </div>
                )}
              </div>

              {/* Technical Specs + Mini QR */}
              <div className="rounded-xl bg-panel border border-hullBorder p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-3">
                  Technical Specifications &amp; Field QR
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-center">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs text-slate-400">Capacity</div>
                      <div className="font-mono font-bold text-white">
                        {bucketData.bucket.capacityM3.toFixed(1)} m³
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Tare Weight</div>
                      <div className="font-mono font-bold text-white">
                        {bucketData.bucket.tareWeightKg.toLocaleString()} kg
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Condition</div>
                      <div className="mt-0.5">
                        <ConditionPill condition={bucketData.bucket.condition} />
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Last Updated</div>
                      <div className="font-mono text-xs text-slate-200 mt-0.5">
                        {formatDateTime(bucketData.bucket.updatedAt)}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onQrBucket(bucketData.bucket.id)}
                    title="Click to enlarge & print QR tag"
                    className="justify-self-center p-1.5 bg-white rounded-md"
                  >
                    <QrCodeSvg
                      value={`${originUrl}/?bucket=${encodeURIComponent(
                        bucketData.bucket.bucketCode,
                      )}`}
                      size={88}
                    />
                  </button>
                </div>

                {bucketData.bucket.notes && (
                  <div className="mt-3 pt-3 border-t border-hullBorder text-xs text-slate-300">
                    <strong className="text-slate-200">Notes:</strong> {bucketData.bucket.notes}
                  </div>
                )}
              </div>

              {/* Chronological Movement History */}
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-3">
                  <span>Chronological Movement History ({bucketData.history.length})</span>
                  <span>IMMUTABLE AUDIT</span>
                </div>
                <div className="relative pl-4 border-l-2 border-hullBorder space-y-3">
                  {bucketData.history.map((h) => (
                    <div
                      key={h.id}
                      className="relative rounded-lg bg-panel border border-hullBorder p-3"
                    >
                      <span className="absolute -left-[22px] top-3.5 w-2.5 h-2.5 rounded-full bg-cyan-400 ring-2 ring-deck" />
                      <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-abyss border border-hullBorder text-cyan-300">
                          {h.eventType}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {formatDateTime(h.transferDatetime)}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-white">
                        {h.fromLocationLabel || 'Origin'} &rarr; {h.toLocationLabel}
                      </div>
                      <div className="text-xs text-slate-300 mt-1">
                        Condition: <strong>{h.condition}</strong> • Auth:{' '}
                        <strong>{h.authorizedBy}</strong>
                      </div>
                      {h.remarks && (
                        <div className="text-xs text-slate-400 mt-1 italic">“{h.remarks}”</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {mode === 'vessel' && vesselData && (
          <>
            {/* Vessel Drawer Header */}
            <div className="px-5 py-4 bg-panel border-b border-hullBorder flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-abyss border border-hullBorder text-cyan-300">
                    {vesselData.vessel.vesselType}
                  </span>
                  {vesselData.vessel.callSign && (
                    <span className="font-mono text-xs text-slate-400">
                      {vesselData.vessel.callSign}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-extrabold text-white">{vesselData.vessel.name}</h2>
                <p className="text-xs font-medium text-cyan-300 mt-0.5">
                  {vesselData.vessel.companyName}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Inspector"
                className="p-1.5 rounded-md bg-deck hover:bg-panelHover border border-hullBorder text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Vessel Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <button
                type="button"
                onClick={() => onAssignToVessel(vesselData.vessel.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
              >
                <Plus className="w-4 h-4" />
                <span>Deploy Bucket to {vesselData.vessel.name}</span>
              </button>

              <div className="rounded-xl bg-panel border border-hullBorder p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-3">
                  Buckets Currently Onboard ({vesselData.assignedBuckets.length})
                </div>

                {vesselData.assignedBuckets.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 border border-dashed border-hullBorder rounded-lg">
                    No buckets currently deployed onboard {vesselData.vessel.name}.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {vesselData.assignedBuckets.map((b) => (
                      <div
                        key={b.id}
                        className="p-3 rounded-lg bg-deck border border-cyan-400/40 flex items-center justify-between gap-2 flex-wrap"
                      >
                        <div
                          onClick={() => onInspectBucket(b.id)}
                          className="cursor-pointer"
                        >
                          <span className="font-mono font-extrabold text-sm text-cyan-300">
                            {b.bucketCode}
                          </span>{' '}
                          <span className="font-mono text-xs text-slate-400">
                            ({b.capacityM3.toFixed(1)}m³)
                          </span>
                          <div className="text-xs text-slate-300">
                            {b.bucketType} • {b.condition}
                          </div>
                        </div>

                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => onInspectBucket(b.id)}
                            className="px-2.5 py-1 rounded text-xs bg-panel hover:bg-panelHover border border-hullBorder text-slate-200"
                          >
                            Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => onTransferBucket(b.id)}
                            className="px-2.5 py-1 rounded text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
                          >
                            ⇄ Offload / Transfer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-3">
                  Vessel Bucket Movement History ({vesselData.history.length})
                </div>
                {vesselData.history.length === 0 ? (
                  <div className="text-xs text-slate-500 text-center py-6">
                    No historical bucket transfers recorded for this vessel.
                  </div>
                ) : (
                  <div className="relative pl-4 border-l-2 border-hullBorder space-y-3">
                    {vesselData.history.map((h) => (
                      <div
                        key={h.id}
                        className="relative rounded-lg bg-panel border border-hullBorder p-3"
                      >
                        <span className="absolute -left-[22px] top-3.5 w-2.5 h-2.5 rounded-full bg-cyan-400 ring-2 ring-deck" />
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <button
                            type="button"
                            onClick={() => onInspectBucket(h.bucketId)}
                            className="font-mono text-xs font-bold text-cyan-300 hover:underline"
                          >
                            {h.bucketCode}
                          </button>
                          <span className="font-mono text-[11px] text-slate-400">
                            {formatDateTime(h.transferDatetime)}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-white">
                          {h.fromLocationLabel || 'Origin'} &rarr; {h.toLocationLabel}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          Auth: <strong className="text-slate-200">{h.authorizedBy}</strong>
                          {h.remarks ? ` — ${h.remarks}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
