'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { History, LayoutGrid, List, Search, X } from 'lucide-react';
import {
  BucketDetailsResponse,
  BucketDto,
  BucketStatus,
  CompanyDto,
  DashboardKpis,
  TransferLogDto,
  VesselDetailsResponse,
  VesselDto,
} from '@/types/fleetbucket';
import { BackendMode, fleetBucketApi } from '@/lib/api';
import { exportBucketsToCsv, exportLogsToCsv, formatStatusLabel } from '@/lib/csv';
import { CommandHeader } from '@/components/CommandHeader';
import { KpiBar } from '@/components/KpiBar';
import { FleetMatrixView } from '@/components/FleetMatrixView';
import { MasterInventoryTable } from '@/components/MasterInventoryTable';
import { AuditTrailTable } from '@/components/AuditTrailTable';
import { QuickInspectDrawer } from '@/components/QuickInspectDrawer';
import { TransferModal } from '@/components/TransferModal';
import { BucketFormModal } from '@/components/BucketFormModal';
import { FleetRosterModal } from '@/components/FleetRosterModal';
import { QrTagModal } from '@/components/QrTagModal';

type ViewMode = 'matrix' | 'table' | 'logs';

const EMPTY_KPIS: DashboardKpis = {
  totalActive: 0,
  deployed: 0,
  available: 0,
  maintenance: 0,
  damaged: 0,
  archivedCount: 0,
  totalCompanies: 0,
  totalVessels: 0,
  activeVesselsWithBuckets: 0,
};

export default function FleetBucketCommandDeckPage() {
  const [backendMode, setBackendMode] = useState<BackendMode>('supabase-live');
  const [kpis, setKpis] = useState<DashboardKpis>(EMPTY_KPIS);
  const [companies, setCompanies] = useState<CompanyDto[]>([]);
  const [vessels, setVessels] = useState<VesselDto[]>([]);
  const [buckets, setBuckets] = useState<BucketDto[]>([]);
  const [logs, setLogs] = useState<TransferLogDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Controls & Filters
  const [view, setView] = useState<ViewMode>('matrix');
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BucketStatus>('ALL');
  const [companyFilter, setCompanyFilter] = useState<string>('ALL');
  const [showArchived, setShowArchived] = useState<boolean>(false);

  // Slide-Over Inspector State
  const [drawerMode, setDrawerMode] = useState<'bucket' | 'vessel' | null>(null);
  const [drawerBucket, setDrawerBucket] = useState<BucketDetailsResponse | null>(null);
  const [drawerVessel, setDrawerVessel] = useState<VesselDetailsResponse | null>(null);

  // Modals State
  const [transferModal, setTransferModal] = useState<{
    open: boolean;
    bucketId?: number | null;
    targetVesselId?: number | null;
    targetShore?: 'YARD' | 'REPAIR_BAY' | null;
  }>({ open: false });
  const [bucketModal, setBucketModal] = useState<{ open: boolean; editBucket: BucketDto | null }>({
    open: false,
    editBucket: null,
  });
  const [rosterOpen, setRosterOpen] = useState<boolean>(false);
  const [qrBucket, setQrBucket] = useState<BucketDto | null>(null);
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const notify = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  }, []);

  const refreshState = useCallback(async () => {
    try {
      const { data, mode } = await fleetBucketApi.getDashboardState();
      setBackendMode(mode);
      setKpis(data.kpis);
      setCompanies(data.companies);
      setVessels(data.vessels);
      setBuckets(data.buckets);
      setLogs(data.logs);
      return data;
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load fleet state.', true);
      return null;
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const handleInspectBucket = useCallback(
    async (bucketId: number) => {
      try {
        const details = await fleetBucketApi.getBucketDetails(bucketId);
        setDrawerVessel(null);
        setDrawerBucket(details);
        setDrawerMode('bucket');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Failed to inspect bucket.', true);
      }
    },
    [notify],
  );

  const handleInspectVessel = useCallback(
    async (vesselId: number) => {
      try {
        const details = await fleetBucketApi.getVesselDetails(vesselId);
        setDrawerBucket(null);
        setDrawerVessel(details);
        setDrawerMode('vessel');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Failed to inspect vessel.', true);
      }
    },
    [notify],
  );

  // Initial load + QR deep-link (?bucket=FB-101) + keyboard shortcuts
  useEffect(() => {
    refreshState().then((data) => {
      if (!data || typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const code = params.get('bucket');
      if (code) {
        const found = data.buckets.find(
          (b) => b.bucketCode.toUpperCase() === code.trim().toUpperCase(),
        );
        if (found) {
          handleInspectBucket(found.id);
        }
      }
    });
  }, [refreshState, handleInspectBucket]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName ?? '';
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        if (qrBucket) setQrBucket(null);
        else if (rosterOpen) setRosterOpen(false);
        else if (bucketModal.open) setBucketModal({ open: false, editBucket: null });
        else if (transferModal.open) setTransferModal({ open: false });
        else if (drawerMode) setDrawerMode(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [qrBucket, rosterOpen, bucketModal.open, transferModal.open, drawerMode]);

  const filteredBuckets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return buckets.filter((b) => {
      if (!showArchived && b.isArchived) return false;
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      if (companyFilter !== 'ALL') {
        if (companyFilter === 'YARD' && b.locationType !== 'YARD') return false;
        if (companyFilter === 'REPAIR_BAY' && b.locationType !== 'REPAIR_BAY') return false;
        if (
          companyFilter !== 'YARD' &&
          companyFilter !== 'REPAIR_BAY' &&
          b.companyId !== Number(companyFilter)
        ) {
          return false;
        }
      }
      if (q) {
        const hay = [
          b.bucketCode,
          b.serialTag,
          b.bucketType,
          b.currentLocationDisplay,
          b.vesselName,
          b.companyName,
          b.status,
          formatStatusLabel(b.status),
          b.condition,
          b.notes,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [buckets, showArchived, statusFilter, companyFilter, search]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (statusFilter !== 'ALL' && l.statusAfter !== statusFilter) return false;
      if (q) {
        const hay = [
          l.bucketCode,
          l.eventType,
          l.fromLocationLabel,
          l.toLocationLabel,
          l.condition,
          l.statusAfter,
          l.authorizedBy,
          l.remarks,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [logs, statusFilter, search]);

  const syncOpenDrawerAfterMutation = async () => {
    await refreshState();
    if (drawerMode === 'bucket' && drawerBucket) {
      await handleInspectBucket(drawerBucket.bucket.id);
    } else if (drawerMode === 'vessel' && drawerVessel) {
      await handleInspectVessel(drawerVessel.vessel.id);
    }
  };

  const hasFilters = search !== '' || statusFilter !== 'ALL' || companyFilter !== 'ALL';

  return (
    <div className="min-h-screen flex flex-col">
      <CommandHeader
        backendMode={backendMode}
        onOpenRoster={() => setRosterOpen(true)}
        onExportCsv={() => {
          if (view === 'logs') {
            exportLogsToCsv(filteredLogs);
            notify(`Exported ${filteredLogs.length} audit log records to CSV.`);
          } else {
            exportBucketsToCsv(filteredBuckets);
            notify(`Exported ${filteredBuckets.length} bucket records to CSV.`);
          }
        }}
        onNewBucket={() => setBucketModal({ open: true, editBucket: null })}
        onOpenTransfer={() => setTransferModal({ open: true })}
      />

      <main className="max-w-[1560px] w-full mx-auto px-4 sm:px-6 py-5 pb-16 flex-1 print:hidden">
        {/* TOP KPI BAR */}
        <KpiBar
          kpis={kpis}
          activeStatusFilter={statusFilter}
          onSelectStatus={(st) => {
            setStatusFilter(st);
            if (
              st === 'DAMAGED' &&
              companyFilter !== 'ALL' &&
              companyFilter !== 'YARD' &&
              companyFilter !== 'REPAIR_BAY'
            ) {
              setCompanyFilter('ALL');
            }
          }}
        />

        {/* INSTANT GLOBAL SEARCH, FILTERS & DUAL VIEW TOGGLE */}
        <section
          aria-label="Global Search, Filters, and View Toggle"
          className="rounded-xl bg-panel border border-hullBorder p-3.5 mb-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
            <div className="relative flex-1 min-w-[230px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Bucket ID, Serial Tag, Vessel, Shipping Company, or Status..."
                aria-label="Instant Global Search"
                className="w-full pl-9 pr-12 py-2 rounded-md bg-abyss border border-hullBorder focus:border-cyan-400 outline-none text-sm text-white placeholder:text-slate-500"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] px-1.5 py-0.5 rounded bg-panel border border-hullBorder text-slate-400">
                  /
                </kbd>
              )}
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | BucketStatus)}
              aria-label="Filter by Status"
              className="px-3 py-2 rounded-md bg-abyss border border-hullBorder text-xs sm:text-sm text-slate-100"
            >
              <option value="ALL">All Statuses</option>
              <option value="DEPLOYED">Deployed (Onboard Vessel)</option>
              <option value="AVAILABLE">Available (Yard / Warehouse)</option>
              <option value="MAINTENANCE">Under Repair / Maintenance</option>
              <option value="DAMAGED">Damaged / Condemned</option>
            </select>

            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              aria-label="Filter by Shipping Company or Shore Facility"
              className="px-3 py-2 rounded-md bg-abyss border border-hullBorder text-xs sm:text-sm text-slate-100 max-w-[260px]"
            >
              <option value="ALL">All Companies &amp; Locations</option>
              <optgroup label="Shore Facilities">
                <option value="YARD">Shore: Main Yard / Warehouse</option>
                <option value="REPAIR_BAY">Shore: Repair Bay / Maintenance</option>
              </optgroup>
              <optgroup label="Shipping Companies (Fleet)">
                {companies
                  .filter((c) => !c.isArchived)
                  .map((c, idx) => (
                    <option key={c.id} value={String(c.id)}>
                      {idx + 1}. {c.name}
                    </option>
                  ))}
              </optgroup>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('ALL');
                  setCompanyFilter('ALL');
                }}
                className="px-2.5 py-2 rounded-md text-xs font-semibold bg-deck hover:bg-panelHover border border-hullBorder text-slate-300"
              >
                Reset
              </button>
            )}
          </div>

          {/* Dual View Toggle (+ Audit Trail View) */}
          <div
            role="tablist"
            aria-label="View Switcher"
            className="inline-flex bg-abyss border border-hullBorder rounded-lg p-1 gap-1 w-full sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === 'matrix'}
              onClick={() => setView('matrix')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                view === 'matrix'
                  ? 'bg-panelElevated text-cyan-300 ring-1 ring-cyan-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Fleet Matrix</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'table'}
              onClick={() => setView('table')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                view === 'table'
                  ? 'bg-panelElevated text-cyan-300 ring-1 ring-cyan-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Master Inventory</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'logs'}
              onClick={() => setView('logs')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                view === 'logs'
                  ? 'bg-panelElevated text-cyan-300 ring-1 ring-cyan-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Audit Trail</span>
            </button>
          </div>
        </section>

        {/* ACTIVE VIEW */}
        {loading ? (
          <div className="rounded-xl bg-panel border border-hullBorder p-12 text-center font-mono text-sm text-slate-400">
            Synchronizing FleetBucket Command Deck...
          </div>
        ) : view === 'matrix' ? (
          <FleetMatrixView
            companies={companies}
            vessels={vessels}
            buckets={buckets}
            search={search}
            statusFilter={statusFilter}
            companyFilter={companyFilter}
            onInspectBucket={handleInspectBucket}
            onInspectVessel={handleInspectVessel}
            onAssignToVessel={(vesselId) =>
              setTransferModal({ open: true, targetVesselId: vesselId })
            }
            onAssignToShore={(shore) => setTransferModal({ open: true, targetShore: shore })}
          />
        ) : view === 'table' ? (
          <MasterInventoryTable
            buckets={filteredBuckets}
            showArchived={showArchived}
            onToggleShowArchived={setShowArchived}
            onInspectBucket={handleInspectBucket}
            onTransferBucket={(bucketId) => setTransferModal({ open: true, bucketId })}
            onQrBucket={(bucketId) => {
              const found = buckets.find((b) => b.id === bucketId) ?? null;
              setQrBucket(found);
            }}
            onEditBucket={(bucketId) => {
              const found = buckets.find((b) => b.id === bucketId) ?? null;
              if (found) setBucketModal({ open: true, editBucket: found });
            }}
            onExportCsv={() => {
              exportBucketsToCsv(filteredBuckets);
              notify(`Exported ${filteredBuckets.length} bucket records to CSV.`);
            }}
          />
        ) : (
          <AuditTrailTable
            logs={filteredLogs}
            onInspectBucket={handleInspectBucket}
            onExportCsv={() => {
              exportLogsToCsv(filteredLogs);
              notify(`Exported ${filteredLogs.length} audit log records to CSV.`);
            }}
          />
        )}
      </main>

      {/* SLIDE-OVER INSPECTOR */}
      <QuickInspectDrawer
        open={drawerMode !== null}
        mode={drawerMode}
        bucketData={drawerBucket}
        vesselData={drawerVessel}
        onClose={() => setDrawerMode(null)}
        onInspectBucket={handleInspectBucket}
        onInspectVessel={handleInspectVessel}
        onTransferBucket={(bucketId) => setTransferModal({ open: true, bucketId })}
        onAssignToVessel={(vesselId) =>
          setTransferModal({ open: true, targetVesselId: vesselId })
        }
        onQrBucket={(bucketId) => {
          const found = buckets.find((b) => b.id === bucketId) ?? null;
          setQrBucket(found);
        }}
        onEditBucket={(bucketId) => {
          const found = buckets.find((b) => b.id === bucketId) ?? null;
          if (found) setBucketModal({ open: true, editBucket: found });
        }}
        onToggleArchiveBucket={async (bucketId, archive) => {
          const auth = window.prompt(
            `${archive ? 'Archive' : 'Restore'} bucket — Enter authorizing officer:`,
            'Engr. R. Dalisay',
          );
          if (!auth) return;
          try {
            await fleetBucketApi.archiveBucket(bucketId, { archive, authorizedBy: auth });
            notify(archive ? 'Bucket archived.' : 'Bucket restored to active inventory.');
            await syncOpenDrawerAfterMutation();
          } catch (err) {
            notify(err instanceof Error ? err.message : 'Archive operation failed.', true);
          }
        }}
      />

      {/* MODALS */}
      <TransferModal
        open={transferModal.open}
        buckets={buckets}
        companies={companies}
        vessels={vessels}
        initialBucketId={transferModal.bucketId}
        initialTargetVesselId={transferModal.targetVesselId}
        initialTargetShore={transferModal.targetShore}
        onClose={() => setTransferModal({ open: false })}
        onSubmitTransfer={async (payload) => {
          await fleetBucketApi.executeTransfer(payload);
          notify('Bucket transfer completed and logged to Audit Trail.');
          await syncOpenDrawerAfterMutation();
        }}
      />

      <BucketFormModal
        open={bucketModal.open}
        editBucket={bucketModal.editBucket}
        buckets={buckets}
        companies={companies}
        vessels={vessels}
        onClose={() => setBucketModal({ open: false, editBucket: null })}
        onCreateBucket={async (payload) => {
          await fleetBucketApi.createBucket(payload);
          notify(`Bucket ${payload.bucketCode.toUpperCase()} registered.`);
          await syncOpenDrawerAfterMutation();
        }}
        onUpdateBucket={async (id, payload) => {
          await fleetBucketApi.updateBucket(id, payload);
          notify(`Bucket ${payload.bucketCode.toUpperCase()} updated.`);
          await syncOpenDrawerAfterMutation();
        }}
      />

      <FleetRosterModal
        open={rosterOpen}
        companies={companies}
        vessels={vessels}
        onClose={() => setRosterOpen(false)}
        onInspectVessel={handleInspectVessel}
        onAddVessel={async (payload) => {
          await fleetBucketApi.createVessel(payload);
          notify(`Vessel ${payload.name} added to fleet roster.`);
          await refreshState();
        }}
        onAddCompany={async (payload) => {
          await fleetBucketApi.createCompany(payload);
          notify(`Company ${payload.name} registered.`);
          await refreshState();
        }}
      />

      <QrTagModal bucket={qrBucket} onClose={() => setQrBucket(null)} />

      {/* TOAST */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg shadow-2xl border-l-4 text-xs sm:text-sm font-semibold max-w-sm print:hidden ${
            toast.isError
              ? 'bg-panelElevated border border-rose-400/40 border-l-rose-400 text-rose-200'
              : 'bg-panelElevated border border-cyan-400/40 border-l-cyan-400 text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
