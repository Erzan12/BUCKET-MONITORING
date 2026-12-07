'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { CompanyDto, VesselDto } from '@/types/fleetbucket';

interface FleetRosterModalProps {
  open: boolean;
  companies: CompanyDto[];
  vessels: VesselDto[];
  onClose: () => void;
  onInspectVessel: (vesselId: number) => void;
  onAddVessel: (payload: {
    companyId: number;
    vesselType: string;
    name: string;
    callSign: string;
  }) => Promise<void>;
  onAddCompany: (payload: { name: string; code: string }) => Promise<void>;
}

export function FleetRosterModal({
  open,
  companies,
  vessels,
  onClose,
  onInspectVessel,
  onAddVessel,
  onAddCompany,
}: FleetRosterModalProps) {
  const activeCompanies = companies.filter((c) => !c.isArchived);
  const activeVessels = vessels.filter((v) => !v.isArchived);

  const [companyId, setCompanyId] = useState<number>(activeCompanies[0]?.id ?? 1);
  const [vesselType, setVesselType] = useState<string>('M/V');
  const [vesselName, setVesselName] = useState<string>('');
  const [callSign, setCallSign] = useState<string>('');
  const [newCompanyName, setNewCompanyName] = useState<string>('');
  const [newCompanyCode, setNewCompanyCode] = useState<string>('');
  const [error, setError] = useState<string>('');

  if (!open) return null;

  const handleVesselSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await onAddVessel({
        companyId: companyId || activeCompanies[0]?.id,
        vesselType,
        name: vesselName.trim(),
        callSign: callSign.trim(),
      });
      setVesselName('');
      setCallSign('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add vessel.');
    }
  };

  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await onAddCompany({
        name: newCompanyName.trim(),
        code: newCompanyCode.trim(),
      });
      setNewCompanyName('');
      setNewCompanyCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add company.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:hidden">
      <div className="w-full max-w-[860px] rounded-2xl bg-panel border border-hullBorderStrong shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-deck border-b border-hullBorder flex items-center justify-between">
          <h2 className="text-base font-bold text-white">
            Fleet Roster Management ({activeCompanies.length} Companies • {activeVessels.length}{' '}
            Vessels)
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded bg-panel hover:bg-panelHover border border-hullBorder text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-400/45 text-xs font-semibold text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <form
              onSubmit={handleVesselSubmit}
              className="rounded-xl bg-deck border border-hullBorder p-4 space-y-2.5"
            >
              <div className="font-mono text-xs uppercase tracking-wider text-slate-300 font-bold">
                Add Vessel to Roster
              </div>
              <select
                value={companyId || activeCompanies[0]?.id || ''}
                onChange={(e) => setCompanyId(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-xs text-white"
              >
                {activeCompanies.map((c, idx) => (
                  <option key={c.id} value={c.id}>
                    {idx + 1}. {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-[95px_1fr] gap-2">
                <select
                  value={vesselType}
                  onChange={(e) => setVesselType(e.target.value)}
                  className="px-2.5 py-2 rounded-md bg-abyss border border-hullBorder text-xs text-white"
                >
                  <option value="M/V">M/V</option>
                  <option value="M/T">M/T</option>
                  <option value="Barge">Barge</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="text"
                  value={vesselName}
                  onChange={(e) => setVesselName(e.target.value)}
                  placeholder="e.g., M/V Pacific Star"
                  className="px-3 py-2 rounded-md bg-abyss border border-hullBorder text-xs text-white"
                  required
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={callSign}
                  onChange={(e) => setCallSign(e.target.value)}
                  placeholder="Call Sign (Optional)"
                  className="flex-1 px-3 py-2 rounded-md bg-abyss border border-hullBorder text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-md text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
                >
                  + Add Vessel
                </button>
              </div>
            </form>

            <form
              onSubmit={handleCompanySubmit}
              className="rounded-xl bg-deck border border-hullBorder p-4 space-y-2.5"
            >
              <div className="font-mono text-xs uppercase tracking-wider text-slate-300 font-bold">
                Register Shipping Company
              </div>
              <input
                type="text"
                value={newCompanyName}
                onChange={(e) => setNewCompanyName(e.target.value)}
                placeholder="Company Legal Name *"
                className="w-full px-3 py-2 rounded-md bg-abyss border border-hullBorder text-xs text-white"
                required
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={10}
                  value={newCompanyCode}
                  onChange={(e) => setNewCompanyCode(e.target.value)}
                  placeholder="Short Code (e.g., MMSC) *"
                  className="flex-1 px-3 py-2 rounded-md bg-abyss border border-hullBorder font-mono text-xs text-white"
                  required
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  + Add Company
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Pre-loaded with the exact 8 shipping companies &amp; 46 vessels. Vessels carrying
                buckets are protected by database foreign-key &amp; archive guards.
              </p>
            </form>
          </div>

          <div className="rounded-xl bg-deck border border-hullBorder p-4">
            <div className="font-mono text-xs uppercase tracking-wider text-slate-400 mb-3">
              Active Fleet Hierarchy
            </div>
            <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
              {activeCompanies.map((c, idx) => {
                const vList = activeVessels.filter((v) => v.companyId === c.id);
                return (
                  <div
                    key={c.id}
                    className="p-3 rounded-lg bg-panel border border-hullBorder"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm text-white">
                        {idx + 1}. {c.name}{' '}
                        <span className="font-mono text-xs text-slate-400">[{c.code}]</span>
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        {vList.length} vessels
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {vList.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            onClose();
                            onInspectVessel(v.id);
                          }}
                          className="px-2 py-0.5 rounded font-mono text-xs bg-abyss hover:bg-panelHover border border-hullBorder hover:border-cyan-400 text-slate-200"
                        >
                          {v.name}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-5 py-3 bg-deck border-t border-hullBorder flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md text-xs font-semibold bg-panel hover:bg-panelHover border border-hullBorder text-slate-200"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
