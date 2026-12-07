import {
  BucketCondition,
  BucketDetailsResponse,
  BucketDto,
  BucketStatus,
  CompanyDto,
  DashboardStateResponse,
  LocationType,
  TransferLogDto,
  VesselDetailsResponse,
  VesselDto,
} from '@/types/fleetbucket';

const STORAGE_KEY = 'fleetbucket_preview_state_v1';

const INITIAL_COMPANIES: Array<{ id: number; name: string; code: string; vessels: Array<[string, 'M/V' | 'M/T' | 'Barge', string]> }> = [
  {
    id: 1,
    name: 'Sandy Victor Shipping Corp.',
    code: 'SVSC',
    vessels: [
      ['M/V Anika TV', 'M/V', 'DU-2101'],
      ['M/V Alexis Sandy', 'M/V', 'DU-2102'],
      ['M/V Anton Miguel', 'M/V', 'DU-2103'],
      ['M/V Alessandro', 'M/V', 'DU-2104'],
      ['M/V Marie Bernadette', 'M/V', 'DU-2105'],
      ['M/V Lian V', 'M/V', 'DU-2106'],
      ['M/V Stephen V', 'M/V', 'DU-2107'],
    ],
  },
  {
    id: 2,
    name: 'Visayan Inter-Island Shipping Corp.',
    code: 'VISC',
    vessels: [
      ['M/V Maria Annie', 'M/V', 'DY-3201'],
      ['M/V Maria Liana', 'M/V', 'DY-3202'],
      ['M/V Rosemarie V', 'M/V', 'DY-3203'],
      ['M/V Allen V', 'M/V', 'DY-3204'],
      ['M/V Audie', 'M/V', 'DY-3205'],
      ['M/V Aleandro Vito', 'M/V', 'DY-3206'],
      ['M/V Alexander NV', 'M/V', 'DY-3207'],
      ['M/V Mark V', 'M/V', 'DY-3208'],
    ],
  },
  {
    id: 3,
    name: 'Avega Bros. Marine Carriers Inc.',
    code: 'ABMC',
    vessels: [
      ['M/V Xander', 'M/V', 'DZ-4301'],
      ['M/V Zachary', 'M/V', 'DZ-4302'],
      ['M/V Claudia Alexis', 'M/V', 'DZ-4303'],
      ['M/V Alfonso Miguel', 'M/V', 'DZ-4304'],
      ['M/V Lance Ian', 'M/V', 'DZ-4305'],
      ['M/V Nikaella V', 'M/V', 'DZ-4306'],
      ['M/V Lorenz', 'M/V', 'DZ-4307'],
      ['M/V Christian V', 'M/V', 'DZ-4308'],
    ],
  },
  {
    id: 4,
    name: 'Phil. Commercial Tramp Shipping Corp.',
    code: 'PCTS',
    vessels: [
      ['M/V Edwin', 'M/V', 'DW-5401'],
      ['M/V Nicole Ingrid', 'M/V', 'DW-5402'],
      ['M/V Augusto Miguel', 'M/V', 'DW-5403'],
      ['M/V Alyanna', 'M/V', 'DW-5404'],
      ['M/V Alvin', 'M/V', 'DW-5405'],
      ['M/V Rosario', 'M/V', 'DW-5406'],
      ['M/V Asuncion', 'M/V', 'DW-5407'],
      ['M/V Daniel V', 'M/V', 'DW-5408'],
    ],
  },
  {
    id: 5,
    name: 'Ligaya Maritime Ventures Corp.',
    code: 'LMVC',
    vessels: [
      ['M/V Zarah Allison', 'M/V', 'DX-6501'],
      ['M/V Ligaya NV', 'M/V', 'DX-6502'],
      ['M/V Samantha Alec', 'M/V', 'DX-6503'],
      ['M/V Jeselli', 'M/V', 'DX-6504'],
      ['M/V Cecilia V', 'M/V', 'DX-6505'],
      ['M/V Richelle', 'M/V', 'DX-6506'],
    ],
  },
  {
    id: 6,
    name: 'Archipelago Charter Carriers Inc.',
    code: 'ACCI',
    vessels: [['Barge Bismark', 'Barge', 'BG-7601']],
  },
  {
    id: 7,
    name: 'Avega Bros. Integrated Shipping Corp.',
    code: 'ABIS',
    vessels: [
      ['Barge Julienne', 'Barge', 'BG-8701'],
      ['Barge Ligaya V', 'Barge', 'BG-8702'],
      ['M/T Augusto V', 'M/T', 'MT-8703'],
      ['M/T Alexander', 'M/T', 'MT-8704'],
    ],
  },
  {
    id: 8,
    name: 'Wendel Vega Marine Carriers Corp.',
    code: 'WVMC',
    vessels: [
      ['M/V Wenvee Uno', 'M/V', 'WV-9801'],
      ['M/V Wenvee Dos', 'M/V', 'WV-9802'],
      ['M/V Wenvee Tres', 'M/V', 'WV-9803'],
      ['Barge Aseana 1', 'Barge', 'BG-9804'],
    ],
  },
];

interface RawStore {
  companies: CompanyDto[];
  vessels: VesselDto[];
  buckets: BucketDto[];
  logs: TransferLogDto[];
}

function buildInitialStore(): RawStore {
  const companies: CompanyDto[] = [];
  const vessels: VesselDto[] = [];
  let vId = 1;

  for (const grp of INITIAL_COMPANIES) {
    companies.push({
      id: grp.id,
      name: grp.name,
      code: grp.code,
      sortOrder: grp.id,
      isArchived: false,
      createdAt: '2026-10-01T08:00:00Z',
    });
    for (const [vName, vType, callSign] of grp.vessels) {
      vessels.push({
        id: vId++,
        companyId: grp.id,
        name: vName,
        vesselType: vType,
        callSign,
        isArchived: false,
        companyName: grp.name,
        companyCode: grp.code,
        createdAt: '2026-10-01T08:00:00Z',
      });
    }
  }

  const findVessel = (name: string) => vessels.find((v) => v.name === name)!;

  const seedDefs: Array<{
    code: string;
    tag: string;
    type: string;
    cap: number;
    wt: number;
    loc: LocationType;
    vName?: string;
    status: BucketStatus;
    cond: BucketCondition;
    notes: string;
    auth: string;
    remarks: string;
    time: string;
  }> = [
    { code: 'FB-101', tag: 'TAG-MRC-260101', type: 'Electro-Hydraulic Clamshell Grab', cap: 5.0, wt: 4250, loc: 'VESSEL', vName: 'M/V Anika TV', status: 'DEPLOYED', cond: 'Good', notes: 'Primary bulk clinker & coal discharge grab onboard M/V Anika TV.', auth: 'Port Supt. J. Mendoza', remarks: 'Direct ship-to-ship crane transfer at Pier 14 Anchorage.', time: '2026-12-02T09:15:00Z' },
    { code: 'FB-102', tag: 'TAG-MRC-260102', type: 'Heavy-Duty Two-Rope Clamshell', cap: 3.5, wt: 2980, loc: 'VESSEL', vName: 'M/V Anika TV', status: 'DEPLOYED', cond: 'Good', notes: 'Starboard crane auxiliary bulk bucket paired on M/V Anika TV.', auth: 'Port Supt. J. Mendoza', remarks: 'Assigned as second grab unit to double discharge rate.', time: '2026-12-04T14:20:00Z' },
    { code: 'FB-103', tag: 'TAG-MRC-260103', type: 'Radio Remote Control Single-Line', cap: 4.5, wt: 3600, loc: 'VESSEL', vName: 'M/V Maria Annie', status: 'DEPLOYED', cond: 'Good', notes: 'Assigned for Cebu-Iloilo aggregate & grain charter.', auth: 'Ops Supv. L. Villanueva', remarks: 'Loaded at Cebu Baseport Berth 4.', time: '2026-12-01T11:00:00Z' },
    { code: 'FB-104', tag: 'TAG-MRC-260104', type: 'Electro-Hydraulic Clamshell Grab', cap: 6.0, wt: 4890, loc: 'VESSEL', vName: 'M/V Xander', status: 'DEPLOYED', cond: 'Good', notes: 'High-density nickel ore / limestone grab with Hardox 500 lips.', auth: 'Chief Mate A. Bautista', remarks: 'Dispatched for Surigao mineral bulk run.', time: '2026-12-05T07:45:00Z' },
    { code: 'FB-105', tag: 'TAG-MRC-260105', type: 'Four-Rope Heavy Bulk Grab', cap: 4.0, wt: 3420, loc: 'VESSEL', vName: 'M/V Edwin', status: 'DEPLOYED', cond: 'Fair', notes: 'Minor surface wear on port cutting edge; scheduled check next port call.', auth: 'Ops Supv. L. Villanueva', remarks: 'Slight lip edge wear noted; approved fit for tramp voyage.', time: '2026-11-29T16:10:00Z' },
    { code: 'FB-106', tag: 'TAG-MRC-260106', type: 'Radio Remote Control Single-Line', cap: 4.5, wt: 3610, loc: 'VESSEL', vName: 'M/V Zarah Allison', status: 'DEPLOYED', cond: 'Good', notes: 'Battery pack replaced prior to dispatch to M/V Zarah Allison.', auth: 'Port Supt. J. Mendoza', remarks: 'Fresh 24V battery cells installed before vessel loading.', time: '2026-12-03T13:30:00Z' },
    { code: 'FB-107', tag: 'TAG-MRC-260107', type: 'Orange Peel Scrap & Rock Grab', cap: 5.5, wt: 5100, loc: 'VESSEL', vName: 'Barge Bismark', status: 'DEPLOYED', cond: 'Good', notes: '6-tine heavy rock & riprap barge handling unit on Barge Bismark.', auth: 'Barge Master D. Santos', remarks: 'Secured on deck cradle for breakwater armour rock project.', time: '2026-12-04T08:05:00Z' },
    { code: 'FB-108', tag: 'TAG-MRC-260108', type: 'Heavy-Duty Two-Rope Clamshell', cap: 3.5, wt: 2950, loc: 'VESSEL', vName: 'M/V Wenvee Uno', status: 'DEPLOYED', cond: 'Good', notes: 'Deployed for Mindanao inter-island fertilizer & gypsum run.', auth: 'Capt. N. Velasco', remarks: 'Loaded via shore crane; wire sockets inspected.', time: '2026-12-06T10:40:00Z' },
    { code: 'FB-109', tag: 'TAG-MRC-260109', type: 'Electro-Hydraulic Clamshell Grab', cap: 5.0, wt: 4250, loc: 'YARD', status: 'AVAILABLE', cond: 'Good', notes: 'Load-tested, greased, and staged at North Pier Bay A-2 ready for dispatch.', auth: 'Yard Foreman P. Reyes', remarks: 'Offloaded, washed down with freshwater, greased, and staged.', time: '2026-12-05T17:00:00Z' },
    { code: 'FB-110', tag: 'TAG-MRC-260110', type: 'Deck Cargo Hopper / Skip Bucket', cap: 2.5, wt: 1650, loc: 'YARD', status: 'AVAILABLE', cond: 'Good', notes: 'Standby general bulk skip in Main Warehouse Rack 04.', auth: 'Yard Foreman P. Reyes', remarks: 'Stored in Main Warehouse Rack 04.', time: '2026-12-01T15:20:00Z' },
    { code: 'FB-111', tag: 'TAG-MRC-260111', type: 'Four-Rope Heavy Bulk Grab', cap: 4.0, wt: 3400, loc: 'YARD', status: 'AVAILABLE', cond: 'Fair', notes: 'Returned from M/V Claudia Alexis; passed MPI sheave pin inspection.', auth: 'Yard Foreman P. Reyes', remarks: 'Returned to yard after charter completion; passed MPI pin check.', time: '2026-12-06T16:30:00Z' },
    { code: 'FB-112', tag: 'TAG-MRC-260112', type: 'Electro-Hydraulic Clamshell Grab', cap: 6.0, wt: 4900, loc: 'REPAIR_BAY', status: 'MAINTENANCE', cond: 'Needs Repair', notes: 'Port hydraulic cylinder rod seal replacement & pressure bench test.', auth: 'Chief Mech. T. Aquino', remarks: 'Pulled to Repair Bay 2 for seal kit overhaul.', time: '2026-12-05T11:15:00Z' },
    { code: 'FB-113', tag: 'TAG-MRC-260113', type: 'Heavy-Duty Two-Rope Clamshell', cap: 3.5, wt: 2975, loc: 'REPAIR_BAY', status: 'MAINTENANCE', cond: 'Needs Repair', notes: 'Hardox 450 jaw lip plate re-welding and center hinge bushing overhaul.', auth: 'Chief Mech. T. Aquino', remarks: 'Scheduled Hardox 450 jaw lip plate build-up welding.', time: '2026-12-06T09:00:00Z' },
    { code: 'FB-114', tag: 'TAG-MRC-260114', type: 'Deck Cargo Hopper / Skip Bucket', cap: 2.5, wt: 1620, loc: 'YARD', status: 'DAMAGED', cond: 'Damaged', notes: 'Quarantined in Condemned Bay: main lifting lug structural crack — DO NOT DEPLOY.', auth: 'Safety Insp. V. Morales', remarks: 'NDT dye-penetrant inspection found main padeye fracture. Condemned.', time: '2026-12-03T15:45:00Z' },
  ];

  const buckets: BucketDto[] = [];
  const logs: TransferLogDto[] = [];
  let logId = 1;

  seedDefs.forEach((s, idx) => {
    const id = idx + 1;
    const v = s.vName ? findVessel(s.vName) : null;
    const display =
      s.loc === 'VESSEL' && v
        ? v.name
        : s.loc === 'REPAIR_BAY'
          ? 'Repair Bay / Maintenance'
          : s.status === 'DAMAGED'
            ? 'Main Yard (Quarantine)'
            : 'Main Yard / Warehouse';

    buckets.push({
      id,
      bucketCode: s.code,
      serialTag: s.tag,
      bucketType: s.type,
      capacityM3: s.cap,
      tareWeightKg: s.wt,
      locationType: s.loc,
      vesselId: v ? v.id : null,
      vesselName: v ? v.name : null,
      vesselType: v ? v.vesselType : null,
      companyId: v ? v.companyId : null,
      companyName: v ? v.companyName : null,
      companyCode: v ? v.companyCode : null,
      status: s.status,
      condition: s.cond,
      notes: s.notes,
      isArchived: false,
      currentLocationDisplay: display,
      updatedAt: s.time,
      createdAt: '2026-10-05T08:00:00Z',
    });

    logs.push({
      id: logId++,
      bucketId: id,
      bucketCode: s.code,
      eventType: 'CREATED',
      fromLocationType: null,
      fromVesselId: null,
      fromLocationLabel: 'Asset Registration',
      toLocationType: 'YARD',
      toVesselId: null,
      toLocationLabel: 'Main Yard / Warehouse',
      transferDatetime: '2026-10-05T08:00:00Z',
      condition: 'Good',
      statusAfter: 'AVAILABLE',
      authorizedBy: 'Engr. R. Dalisay',
      remarks: `Commissioned ${s.type} (${s.cap}m³).`,
      createdAt: '2026-10-05T08:00:00Z',
    });

    if (v || s.loc !== 'YARD' || s.status === 'DAMAGED') {
      logs.push({
        id: logId++,
        bucketId: id,
        bucketCode: s.code,
        eventType: 'TRANSFER',
        fromLocationType: 'YARD',
        fromVesselId: null,
        fromLocationLabel: 'Main Yard / Warehouse',
        toLocationType: s.loc,
        toVesselId: v ? v.id : null,
        toLocationLabel: v ? `${v.name} (${v.companyName})` : display,
        transferDatetime: s.time,
        condition: s.cond,
        statusAfter: s.status,
        authorizedBy: s.auth,
        remarks: s.remarks,
        createdAt: s.time,
      });
    }
  });

  logs.sort((a, b) => b.transferDatetime.localeCompare(a.transferDatetime));
  return { companies, vessels, buckets, logs };
}

function readStore(): RawStore {
  if (typeof window === 'undefined') return buildInitialStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as RawStore;
  } catch {
    // ignore storage errors
  }
  const initial = buildInitialStore();
  saveStore(initial);
  return initial;
}

function saveStore(store: RawStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

export const previewFallbackApi = {
  getState(): DashboardStateResponse {
    const store = readStore();
    let totalActive = 0;
    let deployed = 0;
    let available = 0;
    let maintenance = 0;
    let damaged = 0;
    let archivedCount = 0;
    const activeVesselIds = new Set<number>();

    for (const b of store.buckets) {
      if (b.isArchived) {
        archivedCount++;
        continue;
      }
      totalActive++;
      if (b.status === 'DEPLOYED') {
        deployed++;
        if (b.vesselId) activeVesselIds.add(b.vesselId);
      } else if (b.status === 'AVAILABLE') available++;
      else if (b.status === 'MAINTENANCE') maintenance++;
      else if (b.status === 'DAMAGED') damaged++;
    }

    return {
      kpis: {
        totalActive,
        deployed,
        available,
        maintenance,
        damaged,
        archivedCount,
        totalCompanies: store.companies.filter((c) => !c.isArchived).length,
        totalVessels: store.vessels.filter((v) => !v.isArchived).length,
        activeVesselsWithBuckets: activeVesselIds.size,
      },
      companies: store.companies,
      vessels: store.vessels,
      buckets: [...store.buckets].sort((a, b) =>
        a.bucketCode.localeCompare(b.bucketCode, undefined, { numeric: true }),
      ),
      logs: [...store.logs].sort((a, b) => b.transferDatetime.localeCompare(a.transferDatetime)),
      serverTime: new Date().toISOString(),
    };
  },

  getBucketDetails(id: number): BucketDetailsResponse {
    const store = readStore();
    const bucket = store.buckets.find((b) => b.id === id);
    if (!bucket) throw new Error('Bucket not found.');
    const history = store.logs
      .filter((l) => l.bucketId === id)
      .sort((a, b) => b.transferDatetime.localeCompare(a.transferDatetime));
    return { bucket, history };
  },

  getVesselDetails(id: number): VesselDetailsResponse {
    const store = readStore();
    const vessel = store.vessels.find((v) => v.id === id);
    if (!vessel) throw new Error('Vessel not found.');
    const assignedBuckets = store.buckets.filter((b) => b.vesselId === id && !b.isArchived);
    const history = store.logs
      .filter((l) => l.fromVesselId === id || l.toVesselId === id)
      .sort((a, b) => b.transferDatetime.localeCompare(a.transferDatetime));
    return { vessel, assignedBuckets, history };
  },

  transferBucket(payload: {
    bucketId: number;
    toLocationType: LocationType;
    toVesselId?: number | null;
    statusOverride?: string;
    transferDatetime: string;
    condition: string;
    authorizedBy: string;
    remarks?: string;
  }): BucketDetailsResponse {
    const store = readStore();
    const b = store.buckets.find((x) => x.id === payload.bucketId);
    if (!b) throw new Error('Bucket not found.');
    if (b.isArchived) throw new Error('Archived buckets cannot be transferred.');

    let nextStatus: BucketStatus = 'AVAILABLE';
    let targetVessel: VesselDto | null = null;
    let toLabel = 'Main Yard / Warehouse';
    let display = 'Main Yard / Warehouse';
    const override = (payload.statusOverride ?? '').toUpperCase();

    if (payload.toLocationType === 'VESSEL') {
      if (payload.condition === 'Damaged' || override === 'DAMAGED') {
        throw new Error(
          'Safety Lock: Damaged or Condemned buckets cannot be deployed onboard a vessel.',
        );
      }
      targetVessel = store.vessels.find((v) => v.id === payload.toVesselId) ?? null;
      if (!targetVessel) throw new Error('Destination vessel does not exist.');
      nextStatus = 'DEPLOYED';
      toLabel = `${targetVessel.name} (${targetVessel.companyName})`;
      display = targetVessel.name;
    } else if (payload.toLocationType === 'REPAIR_BAY') {
      nextStatus = override === 'DAMAGED' ? 'DAMAGED' : 'MAINTENANCE';
      toLabel = 'Repair Bay / Maintenance';
      display = nextStatus === 'DAMAGED' ? 'Repair Bay (Condemned)' : 'Repair Bay / Maintenance';
    } else {
      const isDmg = payload.condition === 'Damaged' || override === 'DAMAGED';
      nextStatus = isDmg ? 'DAMAGED' : 'AVAILABLE';
      toLabel = isDmg ? 'Main Yard / Warehouse (Condemned Quarantine)' : 'Main Yard / Warehouse';
      display = isDmg ? 'Main Yard (Quarantine)' : 'Main Yard / Warehouse';
    }

    const sameLoc =
      b.locationType === payload.toLocationType &&
      (b.vesselId ?? null) === (targetVessel ? targetVessel.id : null);
    if (sameLoc && b.status === nextStatus) {
      throw new Error(
        `Single-Location Integrity Rule: Bucket ${b.bucketCode} is already assigned to ${toLabel}.`,
      );
    }

    const fromLabel =
      b.locationType === 'VESSEL' && b.vesselName
        ? `${b.vesselName} (${b.companyName})`
        : b.currentLocationDisplay;
    const prevLocType = b.locationType;
    const prevVesselId = b.vesselId;

    b.locationType = payload.toLocationType;
    b.vesselId = targetVessel ? targetVessel.id : null;
    b.vesselName = targetVessel ? targetVessel.name : null;
    b.vesselType = targetVessel ? targetVessel.vesselType : null;
    b.companyId = targetVessel ? targetVessel.companyId : null;
    b.companyName = targetVessel ? targetVessel.companyName : null;
    b.companyCode = targetVessel ? targetVessel.companyCode : null;
    b.status = nextStatus;
    b.condition = payload.condition;
    b.currentLocationDisplay = display;
    b.updatedAt = new Date().toISOString();

    const nextLogId = store.logs.reduce((m, l) => Math.max(m, l.id), 0) + 1;
    store.logs.unshift({
      id: nextLogId,
      bucketId: b.id,
      bucketCode: b.bucketCode,
      eventType: 'TRANSFER',
      fromLocationType: prevLocType,
      fromVesselId: prevVesselId,
      fromLocationLabel: fromLabel,
      toLocationType: b.locationType,
      toVesselId: b.vesselId,
      toLocationLabel: toLabel,
      transferDatetime: new Date(payload.transferDatetime).toISOString(),
      condition: payload.condition,
      statusAfter: nextStatus,
      authorizedBy: payload.authorizedBy,
      remarks: payload.remarks ?? '',
      createdAt: b.updatedAt,
    });

    saveStore(store);
    return this.getBucketDetails(b.id);
  },

  createBucket(payload: {
    bucketCode: string;
    serialTag: string;
    bucketType: string;
    capacityM3: number;
    tareWeightKg?: number;
    locationType?: LocationType;
    vesselId?: number | null;
    statusOverride?: string;
    condition?: string;
    authorizedBy: string;
    notes?: string;
  }): BucketDetailsResponse {
    const store = readStore();
    const code = payload.bucketCode.trim().toUpperCase();
    const tag = payload.serialTag.trim().toUpperCase();
    if (store.buckets.some((b) => b.bucketCode.toUpperCase() === code)) {
      throw new Error(`Bucket ID "${code}" already exists.`);
    }
    if (store.buckets.some((b) => b.serialTag.toUpperCase() === tag)) {
      throw new Error(`Serial / Tag "${tag}" already exists.`);
    }

    const locType = payload.locationType ?? 'YARD';
    const cond = payload.condition ?? 'Good';
    const v = locType === 'VESSEL' ? store.vessels.find((x) => x.id === payload.vesselId) ?? null : null;
    if (locType === 'VESSEL' && !v) throw new Error('Destination vessel required.');
    if (locType === 'VESSEL' && cond === 'Damaged') {
      throw new Error('Safety Lock: Damaged buckets cannot be deployed onboard a vessel.');
    }

    const status: BucketStatus =
      locType === 'VESSEL'
        ? 'DEPLOYED'
        : locType === 'REPAIR_BAY'
          ? 'MAINTENANCE'
          : cond === 'Damaged' || payload.statusOverride === 'DAMAGED'
            ? 'DAMAGED'
            : 'AVAILABLE';

    const display =
      locType === 'VESSEL' && v
        ? v.name
        : locType === 'REPAIR_BAY'
          ? 'Repair Bay / Maintenance'
          : status === 'DAMAGED'
            ? 'Main Yard (Quarantine)'
            : 'Main Yard / Warehouse';

    const now = new Date().toISOString();
    const nextId = store.buckets.reduce((m, x) => Math.max(m, x.id), 0) + 1;
    const newBucket: BucketDto = {
      id: nextId,
      bucketCode: code,
      serialTag: tag,
      bucketType: payload.bucketType.trim(),
      capacityM3: payload.capacityM3,
      tareWeightKg: payload.tareWeightKg ?? 0,
      locationType: locType,
      vesselId: v ? v.id : null,
      vesselName: v ? v.name : null,
      vesselType: v ? v.vesselType : null,
      companyId: v ? v.companyId : null,
      companyName: v ? v.companyName : null,
      companyCode: v ? v.companyCode : null,
      status,
      condition: cond,
      notes: payload.notes ?? '',
      isArchived: false,
      currentLocationDisplay: display,
      updatedAt: now,
      createdAt: now,
    };
    store.buckets.push(newBucket);

    const nextLogId = store.logs.reduce((m, l) => Math.max(m, l.id), 0) + 1;
    store.logs.unshift({
      id: nextLogId,
      bucketId: nextId,
      bucketCode: code,
      eventType: 'CREATED',
      fromLocationType: null,
      fromVesselId: null,
      fromLocationLabel: 'Asset Registration',
      toLocationType: locType,
      toVesselId: v ? v.id : null,
      toLocationLabel: v ? `${v.name} (${v.companyName})` : display,
      transferDatetime: now,
      condition: cond,
      statusAfter: status,
      authorizedBy: payload.authorizedBy,
      remarks: payload.notes || 'Initial asset registration into FleetBucket.',
      createdAt: now,
    });

    saveStore(store);
    return this.getBucketDetails(nextId);
  },

  updateBucket(
    id: number,
    payload: {
      bucketCode: string;
      serialTag: string;
      bucketType: string;
      capacityM3: number;
      tareWeightKg?: number;
      condition: string;
      status?: string;
      authorizedBy: string;
      notes?: string;
    },
  ): BucketDetailsResponse {
    const store = readStore();
    const b = store.buckets.find((x) => x.id === id);
    if (!b) throw new Error('Bucket not found.');
    if (b.locationType === 'VESSEL' && (payload.condition === 'Damaged' || payload.status === 'DAMAGED')) {
      throw new Error('Safety Rule: Active vessel buckets cannot be marked Damaged while onboard.');
    }

    b.bucketCode = payload.bucketCode.trim().toUpperCase();
    b.serialTag = payload.serialTag.trim().toUpperCase();
    b.bucketType = payload.bucketType.trim();
    b.capacityM3 = payload.capacityM3;
    b.tareWeightKg = payload.tareWeightKg ?? b.tareWeightKg;
    b.condition = payload.condition;
    if (b.locationType === 'YARD') {
      b.status = payload.status === 'DAMAGED' || payload.condition === 'Damaged' ? 'DAMAGED' : 'AVAILABLE';
      b.currentLocationDisplay = b.status === 'DAMAGED' ? 'Main Yard (Quarantine)' : 'Main Yard / Warehouse';
    } else if (b.locationType === 'REPAIR_BAY') {
      b.status = payload.status === 'DAMAGED' ? 'DAMAGED' : 'MAINTENANCE';
    }
    b.notes = payload.notes ?? b.notes;
    b.updatedAt = new Date().toISOString();

    const nextLogId = store.logs.reduce((m, l) => Math.max(m, l.id), 0) + 1;
    store.logs.unshift({
      id: nextLogId,
      bucketId: b.id,
      bucketCode: b.bucketCode,
      eventType: 'EDITED',
      fromLocationType: b.locationType,
      fromVesselId: b.vesselId,
      fromLocationLabel: b.currentLocationDisplay,
      toLocationType: b.locationType,
      toVesselId: b.vesselId,
      toLocationLabel: b.currentLocationDisplay,
      transferDatetime: b.updatedAt,
      condition: b.condition,
      statusAfter: b.status,
      authorizedBy: payload.authorizedBy,
      remarks: 'Updated bucket specifications / condition.',
      createdAt: b.updatedAt,
    });

    saveStore(store);
    return this.getBucketDetails(id);
  },

  archiveBucket(id: number, payload: { archive: boolean; authorizedBy: string }): BucketDetailsResponse {
    const store = readStore();
    const b = store.buckets.find((x) => x.id === id);
    if (!b) throw new Error('Bucket not found.');
    if (payload.archive && b.locationType === 'VESSEL') {
      throw new Error('Single-Location Integrity Rule: Cannot archive a bucket while deployed onboard a vessel.');
    }
    b.isArchived = payload.archive;
    b.updatedAt = new Date().toISOString();

    const nextLogId = store.logs.reduce((m, l) => Math.max(m, l.id), 0) + 1;
    store.logs.unshift({
      id: nextLogId,
      bucketId: b.id,
      bucketCode: b.bucketCode,
      eventType: payload.archive ? 'ARCHIVED' : 'RESTORED',
      fromLocationType: b.locationType,
      fromVesselId: b.vesselId,
      fromLocationLabel: b.currentLocationDisplay,
      toLocationType: b.locationType,
      toVesselId: b.vesselId,
      toLocationLabel: b.currentLocationDisplay,
      transferDatetime: b.updatedAt,
      condition: b.condition,
      statusAfter: b.status,
      authorizedBy: payload.authorizedBy,
      remarks: payload.archive ? 'Asset archived.' : 'Asset restored.',
      createdAt: b.updatedAt,
    });

    saveStore(store);
    return this.getBucketDetails(id);
  },

  createCompany(payload: { name: string; code: string }): CompanyDto {
    const store = readStore();
    const nextId = store.companies.reduce((m, c) => Math.max(m, c.id), 0) + 1;
    const company: CompanyDto = {
      id: nextId,
      name: payload.name.trim(),
      code: payload.code.trim().toUpperCase(),
      sortOrder: nextId,
      isArchived: false,
      createdAt: new Date().toISOString(),
    };
    store.companies.push(company);
    saveStore(store);
    return company;
  },

  createVessel(payload: { companyId: number; name: string; vesselType?: string; callSign?: string }) {
    const store = readStore();
    const comp = store.companies.find((c) => c.id === payload.companyId);
    if (!comp) throw new Error('Shipping company not found.');
    const nextId = store.vessels.reduce((m, v) => Math.max(m, v.id), 0) + 1;
    const vessel: VesselDto = {
      id: nextId,
      companyId: comp.id,
      name: payload.name.trim(),
      vesselType: payload.vesselType ?? 'M/V',
      callSign: payload.callSign?.trim().toUpperCase() ?? '',
      isArchived: false,
      companyName: comp.name,
      companyCode: comp.code,
      createdAt: new Date().toISOString(),
    };
    store.vessels.push(vessel);
    saveStore(store);
    return { vessel };
  },
};
