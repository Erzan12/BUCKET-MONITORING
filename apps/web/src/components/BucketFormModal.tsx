'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { BucketDto, CompanyDto, LocationType, VesselDto } from '@/types/fleetbucket';

interface BucketFormModalProps {
  open: boolean;
  editBucket: BucketDto | null;
  buckets: BucketDto[];
  companies: CompanyDto[];
  vessels: VesselDto[];
  onClose: () => void;
  onCreateBucket: (payload: {
    bucketCode: string;
    serialTag: string;
    bucketType: string;
    capacityM3: number;
    tareWeightKg: number;
    locationType: LocationType;
    vesselId: number | null;
    statusOverride: string;
    condition: string;
    authorizedBy: string;
    notes: string;
  }) => Promise<void>;
  onUpdateBucket: (
    id: number,
    payload: {
      bucketCode: string;
      serialTag: string;
      bucketType: string;
      capacityM3: number;
      tareWeightKg: number;
      condition: string;
      status: string;
      authorizedBy: string;
      notes: string;
    },
  ) => Promise<void>;
}

export function BucketFormModal({
  open,
  editBucket,
  buckets,
  companies,
  vessels,
  onClose,
  onCreateBucket,
  onUpdateBucket,
}: BucketFormModalProps) {
  const [bucketCode, setBucketCode] = useState('');
  const [serialTag, setSerialTag] = useState('');
  const [bucketType, setBucketType] = useState('Electro-Hydraulic Clamshell Grab');
  const [capacityM3, setCapacityM3] = useState('5.0');
  const [tareWeightKg, setTareWeightKg] = useState('4250');
  const [destination, setDestination] = useState('SHORE:YARD');
  const [condition, setCondition] = useState('Good');
  const [shoreStatus, setShoreStatus] = useState('AUTO');
  const [authorizedBy, setAuthorizedBy] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');

    if (!editBucket) {
      let maxNum = 100;
      buckets.forEach((b) => {
        const m = b.bucketCode.match(/(\d+)/);
        if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
      });
      const next = maxNum + 1;
      setBucketCode(`FB-${next}`);
      setSerialTag(`TAG-MRC-260${next}`);
      setBucketType('Electro-Hydraulic Clamshell Grab');
      setCapacityM3('5.0');
      setTareWeightKg('4250');
      setDestination('SHORE:YARD');
      setCondition('Good');
      setShoreStatus('AUTO');
      setNotes('');
    } else {
      setBucketCode(editBucket.bucketCode);
      setSerialTag(editBucket.serialTag);
      setBucketType(editBucket.bucketType);
      setCapacityM3(String(editBucket.capacityM3));
      setTareWeightKg(String(editBucket.tareWeightKg));
      setCondition(editBucket.condition);
      setShoreStatus(editBucket.status === 'DAMAGED' ? 'DAMAGED' : 'AUTO');
      setNotes(editBucket.notes || '');
    }
  }, [open, editBucket, buckets]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (!editBucket) {
        let locationType: LocationType = 'YARD';
        let vesselId: number | null = null;
        let statusOverride = '';

        if (destination === 'SHORE:REPAIR_BAY') locationType = 'REPAIR_BAY';
        else if (destination === 'SHORE:YARD_DAMAGED') {
          locationType = 'YARD';
          statusOverride = 'DAMAGED';
        } else if (destination.startsWith('VESSEL:')) {
          locationType = 'VESSEL';
          vesselId = Number(destination.split(':')[1]);
        }

        await onCreateBucket({
          bucketCode,
          serialTag,
          bucketType,
          capacityM3: Number(capacityM3),
          tareWeightKg: Number(tareWeightKg || 0),
          locationType,
          vesselId,
          statusOverride,
          condition,
          authorizedBy: authorizedBy.trim(),
          notes: notes.trim(),
        });
      } else {
        await onUpdateBucket(editBucket.id, {
          bucketCode,
          serialTag,
          bucketType,
          capacityM3: Number(capacityM3),
          tareWeightKg: Number(tareWeightKg || 0),
          condition,
          status: shoreStatus === 'DAMAGED' ? 'DAMAGED' : '',
          authorizedBy: authorizedBy.trim(),
          notes: notes.trim(),
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save bucket.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:hidden">
      <div className="w-full max-w-[600px] rounded-2xl bg-panel border border-hullBorderStrong shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-deck border-b border-hullBorder flex items-center justify-between">
          <h2 className="text-base font-bold text-white">
            {editBucket
              ? `Edit Bucket Specifications — ${editBucket.bucketCode}`
              : 'Register New Maritime Bucket'}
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
            {error && (
              <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-400/45 text-xs font-semibold text-rose-300">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Bucket ID *
                </label>
                <input
                  type="text"
                  value={bucketCode}
                  onChange={(e) => setBucketCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder font-mono text-sm text-white focus:border-cyan-400 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Serial / Tag Number *
                </label>
                <input
                  type="text"
                  value={serialTag}
                  onChange={(e) => setSerialTag(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder font-mono text-sm text-white focus:border-cyan-400 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Bucket Type / Model *
              </label>
              <input
                type="text"
                list="bucket-models-list"
                value={bucketType}
                onChange={(e) => setBucketType(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                required
              />
              <datalist id="bucket-models-list">
                <option value="Electro-Hydraulic Clamshell Grab" />
                <option value="Heavy-Duty Two-Rope Clamshell" />
                <option value="Four-Rope Heavy Bulk Grab" />
                <option value="Radio Remote Control Single-Line" />
                <option value="Orange Peel Scrap & Rock Grab" />
                <option value="Deck Cargo Hopper / Skip Bucket" />
              </datalist>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Capacity (m³) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={capacityM3}
                  onChange={(e) => setCapacityM3(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Tare Weight (kg)
                </label>
                <input
                  type="number"
                  step="10"
                  min="0"
                  value={tareWeightKg}
                  onChange={(e) => setTareWeightKg(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                />
              </div>
            </div>

            {!editBucket && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Initial Assigned Location *
                </label>
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                >
                  <optgroup label="Shore Facilities">
                    <option value="SHORE:YARD">Main Yard / Warehouse (Available)</option>
                    <option value="SHORE:REPAIR_BAY">Repair Bay / Maintenance</option>
                    <option value="SHORE:YARD_DAMAGED">Main Yard Quarantine (Damaged)</option>
                  </optgroup>
                  {companies
                    .filter((c) => !c.isArchived)
                    .map((c, idx) => (
                      <optgroup key={c.id} label={`${idx + 1}. ${c.name}`}>
                        {vessels
                          .filter((v) => v.companyId === c.id && !v.isArchived)
                          .map((v) => (
                            <option key={v.id} value={`VESSEL:${v.id}`}>
                              {v.name}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Condition *
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                >
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Needs Repair">Needs Repair</option>
                  <option value="Damaged">Damaged</option>
                </select>
              </div>

              {editBucket && editBucket.locationType !== 'VESSEL' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Shore Status Override
                  </label>
                  <select
                    value={shoreStatus}
                    onChange={(e) => setShoreStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                  >
                    <option value="AUTO">Standard (Match Location)</option>
                    <option value="DAMAGED">Damaged / Condemned (Quarantine)</option>
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Authorized / Logged By *
              </label>
              <input
                type="text"
                list="fleet-officers-list"
                value={authorizedBy}
                onChange={(e) => setAuthorizedBy(e.target.value)}
                placeholder="e.g., Engr. R. Dalisay"
                className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-sm text-white focus:border-cyan-400 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Specifications / Inspection Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Load test certificate, Hardox lip spec, hydraulic pressure rating..."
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
              disabled={saving}
              className="px-4 py-2 rounded-md text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white"
            >
              {saving ? 'Saving...' : 'Save Bucket Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
