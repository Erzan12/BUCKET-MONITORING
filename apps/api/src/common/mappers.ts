import { Bucket, BucketStatus, Company, LocationType, TransferLog, Vessel } from '@prisma/client';

export type BucketWithRelations = Bucket & {
  vessel?: (Vessel & { company?: Company | null }) | null;
};

export function formatCurrentLocationDisplay(
  locationType: LocationType,
  status: BucketStatus,
  vesselName?: string | null,
): string {
  if (locationType === LocationType.VESSEL && vesselName) {
    return vesselName;
  }
  if (locationType === LocationType.REPAIR_BAY) {
    return status === BucketStatus.DAMAGED ? 'Repair Bay (Condemned)' : 'Repair Bay / Maintenance';
  }
  return status === BucketStatus.DAMAGED ? 'Main Yard (Quarantine)' : 'Main Yard / Warehouse';
}

export function mapCompanyDto(c: Company) {
  return {
    id: c.id,
    name: c.name,
    code: c.code,
    sortOrder: c.sortOrder,
    isArchived: c.isArchived,
    createdAt: c.createdAt.toISOString(),
  };
}

export function mapVesselDto(v: Vessel & { company?: Company | null }) {
  return {
    id: v.id,
    companyId: v.companyId,
    name: v.name,
    vesselType: v.vesselType,
    callSign: v.callSign ?? '',
    isArchived: v.isArchived,
    companyName: v.company?.name ?? '',
    companyCode: v.company?.code ?? '',
    createdAt: v.createdAt.toISOString(),
  };
}

export function mapBucketDto(b: BucketWithRelations) {
  const vesselName = b.vessel?.name ?? null;
  const company = b.vessel?.company ?? null;

  return {
    id: b.id,
    bucketCode: b.bucketCode,
    serialTag: b.serialTag,
    bucketType: b.bucketType,
    capacityM3: b.capacityM3,
    tareWeightKg: b.tareWeightKg,
    locationType: b.locationType,
    vesselId: b.vesselId,
    vesselName,
    vesselType: b.vessel?.vesselType ?? null,
    companyId: company?.id ?? null,
    companyName: company?.name ?? null,
    companyCode: company?.code ?? null,
    status: b.status,
    condition: b.condition,
    notes: b.notes,
    isArchived: b.isArchived,
    currentLocationDisplay: formatCurrentLocationDisplay(b.locationType, b.status, vesselName),
    updatedAt: b.updatedAt.toISOString(),
    createdAt: b.createdAt.toISOString(),
  };
}

export function mapTransferLogDto(l: TransferLog) {
  return {
    id: l.id,
    bucketId: l.bucketId,
    bucketCode: l.bucketCode,
    eventType: l.eventType,
    fromLocationType: l.fromLocationType,
    fromVesselId: l.fromVesselId,
    fromLocationLabel: l.fromLocationLabel,
    toLocationType: l.toLocationType,
    toVesselId: l.toVesselId,
    toLocationLabel: l.toLocationLabel,
    transferDatetime: l.transferDatetime.toISOString(),
    condition: l.condition,
    statusAfter: l.statusAfter,
    authorizedBy: l.authorizedBy,
    remarks: l.remarks,
    createdAt: l.createdAt.toISOString(),
  };
}
