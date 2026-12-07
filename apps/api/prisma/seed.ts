import { PrismaClient, LocationType, BucketStatus, AuditEventType } from '@prisma/client';

const prisma = new PrismaClient();

interface FleetSeedGroup {
  name: string;
  code: string;
  sortOrder: number;
  vessels: Array<{ name: string; vesselType: 'M/V' | 'M/T' | 'Barge'; callSign: string }>;
}

const FLEET_ROSTER: FleetSeedGroup[] = [
  {
    name: 'Sandy Victor Shipping Corp.',
    code: 'SVSC',
    sortOrder: 1,
    vessels: [
      { name: 'M/V Anika TV', vesselType: 'M/V', callSign: 'DU-2101' },
      { name: 'M/V Alexis Sandy', vesselType: 'M/V', callSign: 'DU-2102' },
      { name: 'M/V Anton Miguel', vesselType: 'M/V', callSign: 'DU-2103' },
      { name: 'M/V Alessandro', vesselType: 'M/V', callSign: 'DU-2104' },
      { name: 'M/V Marie Bernadette', vesselType: 'M/V', callSign: 'DU-2105' },
      { name: 'M/V Lian V', vesselType: 'M/V', callSign: 'DU-2106' },
      { name: 'M/V Stephen V', vesselType: 'M/V', callSign: 'DU-2107' },
    ],
  },
  {
    name: 'Visayan Inter-Island Shipping Corp.',
    code: 'VISC',
    sortOrder: 2,
    vessels: [
      { name: 'M/V Maria Annie', vesselType: 'M/V', callSign: 'DY-3201' },
      { name: 'M/V Maria Liana', vesselType: 'M/V', callSign: 'DY-3202' },
      { name: 'M/V Rosemarie V', vesselType: 'M/V', callSign: 'DY-3203' },
      { name: 'M/V Allen V', vesselType: 'M/V', callSign: 'DY-3204' },
      { name: 'M/V Audie', vesselType: 'M/V', callSign: 'DY-3205' },
      { name: 'M/V Aleandro Vito', vesselType: 'M/V', callSign: 'DY-3206' },
      { name: 'M/V Alexander NV', vesselType: 'M/V', callSign: 'DY-3207' },
      { name: 'M/V Mark V', vesselType: 'M/V', callSign: 'DY-3208' },
    ],
  },
  {
    name: 'Avega Bros. Marine Carriers Inc.',
    code: 'ABMC',
    sortOrder: 3,
    vessels: [
      { name: 'M/V Xander', vesselType: 'M/V', callSign: 'DZ-4301' },
      { name: 'M/V Zachary', vesselType: 'M/V', callSign: 'DZ-4302' },
      { name: 'M/V Claudia Alexis', vesselType: 'M/V', callSign: 'DZ-4303' },
      { name: 'M/V Alfonso Miguel', vesselType: 'M/V', callSign: 'DZ-4304' },
      { name: 'M/V Lance Ian', vesselType: 'M/V', callSign: 'DZ-4305' },
      { name: 'M/V Nikaella V', vesselType: 'M/V', callSign: 'DZ-4306' },
      { name: 'M/V Lorenz', vesselType: 'M/V', callSign: 'DZ-4307' },
      { name: 'M/V Christian V', vesselType: 'M/V', callSign: 'DZ-4308' },
    ],
  },
  {
    name: 'Phil. Commercial Tramp Shipping Corp.',
    code: 'PCTS',
    sortOrder: 4,
    vessels: [
      { name: 'M/V Edwin', vesselType: 'M/V', callSign: 'DW-5401' },
      { name: 'M/V Nicole Ingrid', vesselType: 'M/V', callSign: 'DW-5402' },
      { name: 'M/V Augusto Miguel', vesselType: 'M/V', callSign: 'DW-5403' },
      { name: 'M/V Alyanna', vesselType: 'M/V', callSign: 'DW-5404' },
      { name: 'M/V Alvin', vesselType: 'M/V', callSign: 'DW-5405' },
      { name: 'M/V Rosario', vesselType: 'M/V', callSign: 'DW-5406' },
      { name: 'M/V Asuncion', vesselType: 'M/V', callSign: 'DW-5407' },
      { name: 'M/V Daniel V', vesselType: 'M/V', callSign: 'DW-5408' },
    ],
  },
  {
    name: 'Ligaya Maritime Ventures Corp.',
    code: 'LMVC',
    sortOrder: 5,
    vessels: [
      { name: 'M/V Zarah Allison', vesselType: 'M/V', callSign: 'DX-6501' },
      { name: 'M/V Ligaya NV', vesselType: 'M/V', callSign: 'DX-6502' },
      { name: 'M/V Samantha Alec', vesselType: 'M/V', callSign: 'DX-6503' },
      { name: 'M/V Jeselli', vesselType: 'M/V', callSign: 'DX-6504' },
      { name: 'M/V Cecilia V', vesselType: 'M/V', callSign: 'DX-6505' },
      { name: 'M/V Richelle', vesselType: 'M/V', callSign: 'DX-6506' },
    ],
  },
  {
    name: 'Archipelago Charter Carriers Inc.',
    code: 'ACCI',
    sortOrder: 6,
    vessels: [{ name: 'Barge Bismark', vesselType: 'Barge', callSign: 'BG-7601' }],
  },
  {
    name: 'Avega Bros. Integrated Shipping Corp.',
    code: 'ABIS',
    sortOrder: 7,
    vessels: [
      { name: 'Barge Julienne', vesselType: 'Barge', callSign: 'BG-8701' },
      { name: 'Barge Ligaya V', vesselType: 'Barge', callSign: 'BG-8702' },
      { name: 'M/T Augusto V', vesselType: 'M/T', callSign: 'MT-8703' },
      { name: 'M/T Alexander', vesselType: 'M/T', callSign: 'MT-8704' },
    ],
  },
  {
    name: 'Wendel Vega Marine Carriers Corp.',
    code: 'WVMC',
    sortOrder: 8,
    vessels: [
      { name: 'M/V Wenvee Uno', vesselType: 'M/V', callSign: 'WV-9801' },
      { name: 'M/V Wenvee Dos', vesselType: 'M/V', callSign: 'WV-9802' },
      { name: 'M/V Wenvee Tres', vesselType: 'M/V', callSign: 'WV-9803' },
      { name: 'Barge Aseana 1', vesselType: 'Barge', callSign: 'BG-9804' },
    ],
  },
];

async function applyPostgresConstraintsAndTriggers() {
  try {
    await prisma.$executeRawUnsafe(`
      ALTER TABLE public.buckets
      DROP CONSTRAINT IF EXISTS chk_buckets_single_location_integrity;
    `);
    await prisma.$executeRawUnsafe(`
      ALTER TABLE public.buckets
      ADD CONSTRAINT chk_buckets_single_location_integrity CHECK (
        (location_type = 'VESSEL'::location_type AND vessel_id IS NOT NULL AND status = 'DEPLOYED'::bucket_status)
        OR
        (location_type = 'YARD'::location_type AND vessel_id IS NULL AND status IN ('AVAILABLE'::bucket_status, 'DAMAGED'::bucket_status))
        OR
        (location_type = 'REPAIR_BAY'::location_type AND vessel_id IS NULL AND status IN ('MAINTENANCE'::bucket_status, 'DAMAGED'::bucket_status))
      );
    `);
    await prisma.$executeRawUnsafe(`
      CREATE OR REPLACE FUNCTION public.prevent_transfer_logs_mutation()
      RETURNS TRIGGER
      LANGUAGE plpgsql
      AS $$
      BEGIN
        RAISE EXCEPTION 'Audit trail violation: transfer_logs records are immutable and cannot be %.', TG_OP;
      END;
      $$;
    `);
    await prisma.$executeRawUnsafe(`
      DROP TRIGGER IF EXISTS trg_transfer_logs_immutable ON public.transfer_logs;
    `);
    await prisma.$executeRawUnsafe(`
      CREATE TRIGGER trg_transfer_logs_immutable
      BEFORE UPDATE OR DELETE ON public.transfer_logs
      FOR EACH ROW
      EXECUTE FUNCTION public.prevent_transfer_logs_mutation();
    `);
    console.log('[FleetBucket Seed] Applied PostgreSQL Single-Location CHECK constraint & Immutable Audit Trigger.');
  } catch (err) {
    console.warn('[FleetBucket Seed] Could not apply raw DDL triggers (run 0001_integrity_and_immutability.sql manually if needed):', err);
  }
}

async function main() {
  console.log('[FleetBucket Seed] Seeding 8 Shipping Companies & 46 Vessels...');

  const vesselByName = new Map<string, { id: number; name: string; companyName: string }>();

  for (const group of FLEET_ROSTER) {
    const company = await prisma.company.upsert({
      where: { name: group.name },
      update: { code: group.code, sortOrder: group.sortOrder },
      create: {
        name: group.name,
        code: group.code,
        sortOrder: group.sortOrder,
      },
    });

    for (const v of group.vessels) {
      const vessel = await prisma.vessel.upsert({
        where: { name: v.name },
        update: {
          companyId: company.id,
          vesselType: v.vesselType,
          callSign: v.callSign,
        },
        create: {
          companyId: company.id,
          name: v.name,
          vesselType: v.vesselType,
          callSign: v.callSign,
        },
      });
      vesselByName.set(v.name, { id: vessel.id, name: vessel.name, companyName: company.name });
    }
  }

  await applyPostgresConstraintsAndTriggers();

  const existingBuckets = await prisma.bucket.count();
  if (existingBuckets > 0) {
    console.log(`[FleetBucket Seed] ${existingBuckets} buckets already present — skipping sample bucket seed.`);
    return;
  }

  console.log('[FleetBucket Seed] Seeding 14 realistic sample buckets & immutable movement history...');

  const sampleBuckets: Array<{
    bucketCode: string;
    serialTag: string;
    bucketType: string;
    capacityM3: number;
    tareWeightKg: number;
    locationType: LocationType;
    vesselName?: string;
    priorVesselName?: string;
    status: BucketStatus;
    condition: 'Good' | 'Fair' | 'Needs Repair' | 'Damaged';
    notes: string;
    authorizedBy: string;
    transferRemarks: string;
    transferTime: string;
  }> = [
    {
      bucketCode: 'FB-101',
      serialTag: 'TAG-MRC-260101',
      bucketType: 'Electro-Hydraulic Clamshell Grab',
      capacityM3: 5.0,
      tareWeightKg: 4250,
      locationType: LocationType.VESSEL,
      priorVesselName: 'M/V Stephen V',
      vesselName: 'M/V Anika TV',
      status: BucketStatus.DEPLOYED,
      condition: 'Good',
      notes: 'Primary bulk clinker & coal discharge grab onboard M/V Anika TV.',
      authorizedBy: 'Port Supt. J. Mendoza',
      transferRemarks: 'Direct ship-to-ship crane transfer at Pier 14 Anchorage.',
      transferTime: '2026-12-02T09:15:00Z',
    },
    {
      bucketCode: 'FB-102',
      serialTag: 'TAG-MRC-260102',
      bucketType: 'Heavy-Duty Two-Rope Clamshell',
      capacityM3: 3.5,
      tareWeightKg: 2980,
      locationType: LocationType.VESSEL,
      vesselName: 'M/V Anika TV',
      status: BucketStatus.DEPLOYED,
      condition: 'Good',
      notes: 'Starboard crane auxiliary bulk bucket paired on M/V Anika TV.',
      authorizedBy: 'Port Supt. J. Mendoza',
      transferRemarks: 'Assigned as second grab unit to double bulk discharge rate.',
      transferTime: '2026-12-04T14:20:00Z',
    },
    {
      bucketCode: 'FB-103',
      serialTag: 'TAG-MRC-260103',
      bucketType: 'Radio Remote Control Single-Line',
      capacityM3: 4.5,
      tareWeightKg: 3600,
      locationType: LocationType.VESSEL,
      vesselName: 'M/V Maria Annie',
      status: BucketStatus.DEPLOYED,
      condition: 'Good',
      notes: 'Assigned for Cebu-Iloilo aggregate & grain charter.',
      authorizedBy: 'Ops Supv. L. Villanueva',
      transferRemarks: 'Loaded at Cebu Baseport Berth 4.',
      transferTime: '2026-12-01T11:00:00Z',
    },
    {
      bucketCode: 'FB-104',
      serialTag: 'TAG-MRC-260104',
      bucketType: 'Electro-Hydraulic Clamshell Grab',
      capacityM3: 6.0,
      tareWeightKg: 4890,
      locationType: LocationType.VESSEL,
      vesselName: 'M/V Xander',
      status: BucketStatus.DEPLOYED,
      condition: 'Good',
      notes: 'High-density nickel ore / limestone grab with Hardox 500 lips.',
      authorizedBy: 'Chief Mate A. Bautista',
      transferRemarks: 'Dispatched for Surigao mineral bulk run.',
      transferTime: '2026-12-05T07:45:00Z',
    },
    {
      bucketCode: 'FB-105',
      serialTag: 'TAG-MRC-260105',
      bucketType: 'Four-Rope Heavy Bulk Grab',
      capacityM3: 4.0,
      tareWeightKg: 3420,
      locationType: LocationType.VESSEL,
      vesselName: 'M/V Edwin',
      status: BucketStatus.DEPLOYED,
      condition: 'Fair',
      notes: 'Minor surface wear on port cutting edge; scheduled check next port call.',
      authorizedBy: 'Ops Supv. L. Villanueva',
      transferRemarks: 'Slight lip edge wear noted; approved fit for tramp voyage.',
      transferTime: '2026-11-29T16:10:00Z',
    },
    {
      bucketCode: 'FB-106',
      serialTag: 'TAG-MRC-260106',
      bucketType: 'Radio Remote Control Single-Line',
      capacityM3: 4.5,
      tareWeightKg: 3610,
      locationType: LocationType.VESSEL,
      vesselName: 'M/V Zarah Allison',
      status: BucketStatus.DEPLOYED,
      condition: 'Good',
      notes: 'Battery pack replaced prior to dispatch to M/V Zarah Allison.',
      authorizedBy: 'Port Supt. J. Mendoza',
      transferRemarks: 'Fresh 24V battery cells installed before vessel loading.',
      transferTime: '2026-12-03T13:30:00Z',
    },
    {
      bucketCode: 'FB-107',
      serialTag: 'TAG-MRC-260107',
      bucketType: 'Orange Peel Scrap & Rock Grab',
      capacityM3: 5.5,
      tareWeightKg: 5100,
      locationType: LocationType.VESSEL,
      vesselName: 'Barge Bismark',
      status: BucketStatus.DEPLOYED,
      condition: 'Good',
      notes: '6-tine heavy rock & riprap barge handling unit on Barge Bismark.',
      authorizedBy: 'Barge Master D. Santos',
      transferRemarks: 'Secured on deck cradle for breakwater armour rock project.',
      transferTime: '2026-12-04T08:05:00Z',
    },
    {
      bucketCode: 'FB-108',
      serialTag: 'TAG-MRC-260108',
      bucketType: 'Heavy-Duty Two-Rope Clamshell',
      capacityM3: 3.5,
      tareWeightKg: 2950,
      locationType: LocationType.VESSEL,
      vesselName: 'M/V Wenvee Uno',
      status: BucketStatus.DEPLOYED,
      condition: 'Good',
      notes: 'Deployed for Mindanao inter-island fertilizer & gypsum run.',
      authorizedBy: 'Capt. N. Velasco',
      transferRemarks: 'Loaded via shore crane; wire sockets inspected.',
      transferTime: '2026-12-06T10:40:00Z',
    },
    {
      bucketCode: 'FB-109',
      serialTag: 'TAG-MRC-260109',
      bucketType: 'Electro-Hydraulic Clamshell Grab',
      capacityM3: 5.0,
      tareWeightKg: 4250,
      locationType: LocationType.YARD,
      priorVesselName: 'M/T Augusto V',
      status: BucketStatus.AVAILABLE,
      condition: 'Good',
      notes: 'Load-tested, greased, and staged at North Pier Bay A-2 ready for dispatch.',
      authorizedBy: 'Yard Foreman P. Reyes',
      transferRemarks: 'Offloaded from M/T Augusto V, washed down with freshwater, greased, and staged.',
      transferTime: '2026-12-05T17:00:00Z',
    },
    {
      bucketCode: 'FB-110',
      serialTag: 'TAG-MRC-260110',
      bucketType: 'Deck Cargo Hopper / Skip Bucket',
      capacityM3: 2.5,
      tareWeightKg: 1650,
      locationType: LocationType.YARD,
      status: BucketStatus.AVAILABLE,
      condition: 'Good',
      notes: 'Standby general bulk skip in Main Warehouse Rack 04.',
      authorizedBy: 'Yard Foreman P. Reyes',
      transferRemarks: 'Initial staging in Main Warehouse Rack 04.',
      transferTime: '2026-12-01T15:20:00Z',
    },
    {
      bucketCode: 'FB-111',
      serialTag: 'TAG-MRC-260111',
      bucketType: 'Four-Rope Heavy Bulk Grab',
      capacityM3: 4.0,
      tareWeightKg: 3400,
      locationType: LocationType.YARD,
      priorVesselName: 'M/V Claudia Alexis',
      status: BucketStatus.AVAILABLE,
      condition: 'Fair',
      notes: 'Returned from M/V Claudia Alexis; passed MPI sheave pin inspection.',
      authorizedBy: 'Yard Foreman P. Reyes',
      transferRemarks: 'Returned to yard after charter completion; passed MPI pin check.',
      transferTime: '2026-12-06T16:30:00Z',
    },
    {
      bucketCode: 'FB-112',
      serialTag: 'TAG-MRC-260112',
      bucketType: 'Electro-Hydraulic Clamshell Grab',
      capacityM3: 6.0,
      tareWeightKg: 4900,
      locationType: LocationType.REPAIR_BAY,
      priorVesselName: 'M/V Rosemarie V',
      status: BucketStatus.MAINTENANCE,
      condition: 'Needs Repair',
      notes: 'Port hydraulic cylinder rod seal replacement & pressure bench test.',
      authorizedBy: 'Chief Mech. T. Aquino',
      transferRemarks: 'Hydraulic oil weepage on port cylinder; pulled to Repair Bay 2 for seal kit overhaul.',
      transferTime: '2026-12-05T11:15:00Z',
    },
    {
      bucketCode: 'FB-113',
      serialTag: 'TAG-MRC-260113',
      bucketType: 'Heavy-Duty Two-Rope Clamshell',
      capacityM3: 3.5,
      tareWeightKg: 2975,
      locationType: LocationType.REPAIR_BAY,
      status: BucketStatus.MAINTENANCE,
      condition: 'Needs Repair',
      notes: 'Hardox 450 jaw lip plate re-welding and center hinge bushing overhaul.',
      authorizedBy: 'Chief Mech. T. Aquino',
      transferRemarks: 'Scheduled Hardox 450 jaw lip plate build-up welding & bushing replacement.',
      transferTime: '2026-12-06T09:00:00Z',
    },
    {
      bucketCode: 'FB-114',
      serialTag: 'TAG-MRC-260114',
      bucketType: 'Deck Cargo Hopper / Skip Bucket',
      capacityM3: 2.5,
      tareWeightKg: 1620,
      locationType: LocationType.YARD,
      priorVesselName: 'Barge Julienne',
      status: BucketStatus.DAMAGED,
      condition: 'Damaged',
      notes: 'Quarantined in Condemned Bay: main lifting lug structural crack — DO NOT DEPLOY.',
      authorizedBy: 'Safety Insp. V. Morales',
      transferRemarks: 'NDT dye-penetrant inspection found main padeye fracture. Condemned & tagged DO NOT USE.',
      transferTime: '2026-12-03T15:45:00Z',
    },
  ];

  for (const item of sampleBuckets) {
    const targetVessel = item.vesselName ? vesselByName.get(item.vesselName) : undefined;
    const priorVessel = item.priorVesselName ? vesselByName.get(item.priorVesselName) : undefined;

    const bucket = await prisma.bucket.create({
      data: {
        bucketCode: item.bucketCode,
        serialTag: item.serialTag,
        bucketType: item.bucketType,
        capacityM3: item.capacityM3,
        tareWeightKg: item.tareWeightKg,
        locationType: item.locationType,
        vesselId: targetVessel ? targetVessel.id : null,
        status: item.status,
        condition: item.condition,
        notes: item.notes,
        updatedAt: new Date(item.transferTime),
        createdAt: new Date('2026-10-05T08:00:00Z'),
      },
    });

    // 1. Initial commissioning log
    await prisma.transferLog.create({
      data: {
        bucketId: bucket.id,
        bucketCode: bucket.bucketCode,
        eventType: AuditEventType.CREATED,
        fromLocationType: null,
        fromVesselId: null,
        fromLocationLabel: 'Asset Registration',
        toLocationType: LocationType.YARD,
        toVesselId: null,
        toLocationLabel: 'Main Yard / Warehouse',
        transferDatetime: new Date('2026-10-05T08:00:00Z'),
        condition: 'Good',
        statusAfter: BucketStatus.AVAILABLE,
        authorizedBy: 'Engr. R. Dalisay',
        remarks: `Commissioned ${item.bucketType} (${item.capacityM3}m³).`,
      },
    });

    // 2. Optional prior vessel leg for rich realistic history
    if (priorVessel) {
      await prisma.transferLog.create({
        data: {
          bucketId: bucket.id,
          bucketCode: bucket.bucketCode,
          eventType: AuditEventType.TRANSFER,
          fromLocationType: LocationType.YARD,
          fromVesselId: null,
          fromLocationLabel: 'Main Yard / Warehouse',
          toLocationType: LocationType.VESSEL,
          toVesselId: priorVessel.id,
          toLocationLabel: `${priorVessel.name} (${priorVessel.companyName})`,
          transferDatetime: new Date('2026-11-08T09:00:00Z'),
          condition: 'Good',
          statusAfter: BucketStatus.DEPLOYED,
          authorizedBy: 'Ops Supv. L. Villanueva',
          remarks: `Dispatched to ${priorVessel.name}.`,
        },
      });
    }

    // 3. Final movement to current active location (unless it stayed in Yard since creation)
    if (targetVessel || priorVessel || item.locationType !== LocationType.YARD) {
      const fromType = priorVessel ? LocationType.VESSEL : LocationType.YARD;
      const fromVesselId = priorVessel ? priorVessel.id : null;
      const fromLabel = priorVessel
        ? `${priorVessel.name} (${priorVessel.companyName})`
        : 'Main Yard / Warehouse';

      const toLabel = targetVessel
        ? `${targetVessel.name} (${targetVessel.companyName})`
        : item.locationType === LocationType.REPAIR_BAY
          ? 'Repair Bay / Maintenance'
          : item.status === BucketStatus.DAMAGED
            ? 'Main Yard / Warehouse (Condemned Quarantine)'
            : 'Main Yard / Warehouse';

      await prisma.transferLog.create({
        data: {
          bucketId: bucket.id,
          bucketCode: bucket.bucketCode,
          eventType: AuditEventType.TRANSFER,
          fromLocationType: fromType,
          fromVesselId,
          fromLocationLabel: fromLabel,
          toLocationType: item.locationType,
          toVesselId: targetVessel ? targetVessel.id : null,
          toLocationLabel: toLabel,
          transferDatetime: new Date(item.transferTime),
          condition: item.condition,
          statusAfter: item.status,
          authorizedBy: item.authorizedBy,
          remarks: item.transferRemarks,
        },
      });
    }
  }

  console.log('[FleetBucket Seed] Completed seeding 8 companies, 46 vessels, and 14 buckets!');
}

main()
  .catch((e) => {
    console.error('[FleetBucket Seed] Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
