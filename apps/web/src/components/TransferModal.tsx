'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, X } from 'lucide-react';
import { BucketDto, CompanyDto, LocationType, VesselDto } from '@/types/fleetbucket';
import { formatStatusLabel, nowLocalDatetimeInput } from '@/lib/csv';

interface TransferModalProps {
  open: boolean;
  buckets: BucketDto[];
  companies: CompanyDto[];
  vessels: VesselDto[];
  initialBucketId?: number | null;
  initialTargetVesselId?: number | null;
  initialTargetShore?: 'YARD' | 'REPAIR_BAY' | null;
  onClose: () => void;
  onSubmitTransfer: (payload: {
    bucketId: number;
    toLocationType: LocationType;
    toVesselId?: number | null;
    statusOverride?: string;
    transferDatetime: string;
    condition: string;
    authorizedBy: string;
    remarks: string;
  }) => Promise<void>;
}

export function TransferModal({
  open,
  buckets,
  companies,
  vessels,
  initialBucketId,
  initialTargetVesselId,
  initialTargetShore,
  onClose,
  onSubmitTransfer,
}: TransferModalProps) {
  const activeBuckets = useMemo(
    () =>
      buckets
        .filter((b) => !b.isArchived)
        .sort((a, b) => {
          if (initialTargetVesselId) {
            const aReady = a.status === 'AVAILABLE' ? 0 : 1;
            const bReady = b.status === 'AVAILABLE' ? 0 : 1;
            if (aReady !== bReady) return aReady - bReady;
          }
          return a.bucketCode.localeCompare(b.bucketCode, undefined, { numeric: true });
        }),
    [buckets, initialTargetVesselId],
  );

  const [selectedBucketId, setSelectedBucketId] = useState<number>(0);
  const [destination, setDestination] = useState<string>('SHORE:YARD');
  const [transferDatetime, setTransferDatetime] = useState<string>('');
  const [condition, setCondition] = useState<string>('Good');
  const [authorizedBy, setAuthorizedBy] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const selectedBucket = useMemo(
    () => activeBuckets.find((b) => b.id === selectedBucketId) ?? activeBuckets[0] ?? null,
    [activeBuckets, selectedBucketId],
  );

  useEffect(() => {
    if (!open || activeBuckets.length === 0) return;
    setError('');
    setRemarks('');
    setTransferDatetime(nowLocalDatetimeInput());

    const chosen =
      (initialBucketId && activeBuckets.find((b) => b.id === initialBucketId)) || activeBuckets[0];
    setSelectedBucketId(chosen.id);
    setCondition(chosen.condition || 'Good');

    if (initialTargetVesselId) {
      setDestination(`VESSEL:${initialTargetVesselId}`);
      if (chosen.condition === 'Damaged') setCondition('Good');
    } else if (initialTargetShore) {
      setDestination(`SHORE:${initialTargetShore}`);
      if (initialTargetShore === 'REPAIR_BAY') setCondition('Needs Repair');
    } else if (chosen.locationType === 'VESSEL') {
      setDestination('SHORE:YARD');
    } else {
      const firstVessel = vessels.find((v) => !v.isArchived && v.id !== chosen.vesselId);
      setDestination(firstVessel ? `VESSEL:${firstVessel.id}` : 'SHORE:REPAIR_BAY');
    }
  }, [open, initialBucketId, initialTargetVesselId, initialTargetShore, activeBuckets, vessels]);

  if (!open) return null;

  const handleDestinationChange = (val: string) => {
    setDestination(val);
    if (val === 'SHORE:REPAIR_BAY' && (condition === 'Good' || condition === 'Fair')) {
      setCondition('Needs Repair');
    } else if (val === 'SHORE:YARD_DAMAGED') {
      setCondition('Damaged');
    } else if (val.startsWith('VESSEL:') && condition === 'Damaged') {
      setCondition('Good');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBucket) return;
    setError('');
    setSubmitting(true);

    try {
      let toLocationType: LocationType = 'YARD';
      let toVesselId: number | null = null;
      let statusOverride = '';

      if (destination === 'SHORE:REPAIR_BAY') {
        toLocationType = 'REPAIR_BAY';
      } else if (destination === 'SHORE:YARD_DAMAGED') {
        toLocationType = 'YARD';
        statusOverride = 'DAMAGED';
      } else if (destination.startsWith('VESSEL:')) {
        toLocationType = 'VESSEL';
        toVesselId = Number(destination.split(':')[1]);
      }

      await onSubmitTransfer({
        bucketId: selectedBucket.id,
        toLocationType,
        toVesselId,
        statusOverride,
        transferDatetime: new Date(transferDatetime).toISOString(),
        condition,
        authorizedBy: authorizedBy.trim(),
        remarks: remarks.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transfer failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const curLocType = selectedBucket?.locationType;
  const curVesselId = selectedBucket?.vesselId;
  const curStatus = selectedBucket?.status;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:hidden">
      <div className="w-full max-w-[620px] rounded-2xl bg-panel border border-hullBorderStrong shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-deck border-b border-hullBorder flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-cyan-300" />
            <span>One-Click Bucket Transfer</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded bg-panel hover:bg-panelHover border border-hullBorder text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
            <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-400/35 text-xs text-slate-200">
              <strong>Single-Location Integrity Active:</strong> Reassigning a bucket atomically
              clears its prior assignment in PostgreSQL and appends a permanent record to{' '}
              <code className="font-mono text-cyan-300">transfer_logs</code>.
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-400/45 text-xs font-semibold text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Select Bucket Asset *
              </label>
              <select
                value={selectedBucket?.id ?? ''}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setSelectedBucketId(id);
                  const b = activeBuckets.find((x) => x.id === id);
                  if (b) setCondition(b.condition);
                }}
                className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                required
              >
                {activeBuckets.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bucketCode} — {b.bucketType} [{b.currentLocationDisplay}]
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-300 mb-1">
                From Location (Locked Current Active Assignment)
              </span>
              <div className="px-3 py-2 rounded-md border border-dashed border-cyan-400/40 bg-cyan-500/5 font-mono text-xs text-cyan-300">
                {selectedBucket
                  ? `${selectedBucket.bucketCode} @ ${
                      selectedBucket.locationType === 'VESSEL' && selectedBucket.companyName
                        ? `${selectedBucket.vesselName} (${selectedBucket.companyName})`
                        : selectedBucket.currentLocationDisplay
                    } [${formatStatusLabel(selectedBucket.status)}]`
                  : '—'}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                To Location (Shore Facility or Company &rarr; Vessel) *
              </label>
              <select
                value={destination}
                onChange={(e) => handleDestinationChange(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                required
              >
                <optgroup label="Shore Facilities (Yard & Maintenance)">
                  <option
                    value="SHORE:YARD"
                    disabled={curLocType === 'YARD' && curStatus === 'AVAILABLE'}
                  >
                    Main Yard / Warehouse (Available)
                    {curLocType === 'YARD' && curStatus === 'AVAILABLE' ? ' — [Current]' : ''}
                  </option>
                  <option
                    value="SHORE:REPAIR_BAY"
                    disabled={curLocType === 'REPAIR_BAY' && curStatus === 'MAINTENANCE'}
                  >
                    Repair Bay / Maintenance Facility (Under Repair)
                    {curLocType === 'REPAIR_BAY' && curStatus === 'MAINTENANCE'
                      ? ' — [Current]'
                      : ''}
                  </option>
                  <option
                    value="SHORE:YARD_DAMAGED"
                    disabled={curLocType === 'YARD' && curStatus === 'DAMAGED'}
                  >
                    Main Yard Quarantine (Damaged / Condemned)
                    {curLocType === 'YARD' && curStatus === 'DAMAGED' ? ' — [Current]' : ''}
                  </option>
                </optgroup>

                {companies
                  .filter((c) => !c.isArchived)
                  .map((c, idx) => {
                    const cVessels = vessels.filter(
                      (v) => v.companyId === c.id && !v.isArchived,
                    );
                    if (cVessels.length === 0) return null;
                    return (
                      <optgroup key={c.id} label={`${idx + 1}. ${c.name}`}>
                        {cVessels.map((v) => {
                          const isSame = curLocType === 'VESSEL' && curVesselId === v.id;
                          return (
                            <option key={v.id} value={`VESSEL:${v.id}`} disabled={isSame}>
                              {v.name}
                              {isSame ? ' — [Current Vessel]' : ''}
                            </option>
                          );
                        })}
                      </optgroup>
                    );
                  })}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Date &amp; Time of Transfer *
                </label>
                <input
                  type="datetime-local"
                  value={transferDatetime}
                  onChange={(e) => setTransferDatetime(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Bucket Condition *
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                  required
                >
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Needs Repair">Needs Repair</option>
                  <option value="Damaged">Damaged</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Authorized / Released By *
              </label>
              <input
                type="text"
                list="fleet-officers-list"
                value={authorizedBy}
                onChange={(e) => setAuthorizedBy(e.target.value)}
                placeholder="e.g., Port Supt. J. Mendoza / Yard Foreman P. Reyes"
                className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                required
              />
              <datalist id="fleet-officers-list">
                <option value="Port Supt. J. Mendoza" />
                <option value="Ops Supv. L. Villanueva" />
                <option value="Engr. R. Dalisay" />
                <option value="Yard Foreman P. Reyes" />
                <option value="Chief Mech. T. Aquino" />
                <option value="Safety Insp. V. Morales" />
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Remarks / Crane &amp; Voyage Notes
              </label>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Pier/berth number, crane check, wire socket inspection, or charter remarks..."
                className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
              />
            </div>
          </div>

          <div className="px-5 py-3.5 bg-deck border-t border-hullBorder flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md text-xs font-semibold bg-panel hover:bg-panelHover border border-hullBorder text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-md text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white"
            >
              {submitting ? 'Executing...' : 'Execute Transfer & Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
