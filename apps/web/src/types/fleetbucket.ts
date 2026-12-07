export type LocationType = 'VESSEL' | 'YARD' | 'REPAIR_BAY';
export type BucketStatus = 'DEPLOYED' | 'AVAILABLE' | 'MAINTENANCE' | 'DAMAGED';
export type BucketCondition = 'Good' | 'Fair' | 'Needs Repair' | 'Damaged';
export type VesselType = 'M/V' | 'M/T' | 'Barge' | 'Other';
export type AuditEventType =
  | 'CREATED'
  | 'TRANSFER'
  | 'STATUS_UPDATE'
  | 'EDITED'
  | 'ARCHIVED'
  | 'RESTORED';

export interface CompanyDto {
  id: number;
  name: string;
  code: string;
  sortOrder: number;
  isArchived: boolean;
  createdAt: string;
}

export interface VesselDto {
  id: number;
  companyId: number;
  name: string;
  vesselType: VesselType | string;
  callSign: string;
  isArchived: boolean;
  companyName: string;
  companyCode: string;
  createdAt: string;
}

export interface BucketDto {
  id: number;
  bucketCode: string;
  serialTag: string;
  bucketType: string;
  capacityM3: number;
  tareWeightKg: number;
  locationType: LocationType;
  vesselId: number | null;
  vesselName: string | null;
  vesselType: string | null;
  companyId: number | null;
  companyName: string | null;
  companyCode: string | null;
  status: BucketStatus;
  condition: BucketCondition | string;
  notes: string;
  isArchived: boolean;
  currentLocationDisplay: string;
  updatedAt: string;
  createdAt: string;
}

export interface TransferLogDto {
  id: number;
  bucketId: number;
  bucketCode: string;
  eventType: AuditEventType;
  fromLocationType: LocationType | null;
  fromVesselId: number | null;
  fromLocationLabel: string;
  toLocationType: LocationType;
  toVesselId: number | null;
  toLocationLabel: string;
  transferDatetime: string;
  condition: BucketCondition | string;
  statusAfter: BucketStatus;
  authorizedBy: string;
  remarks: string;
  createdAt: string;
}

export interface DashboardKpis {
  totalActive: number;
  deployed: number;
  available: number;
  maintenance: number;
  damaged: number;
  archivedCount: number;
  totalCompanies: number;
  totalVessels: number;
  activeVesselsWithBuckets: number;
}

export interface DashboardStateResponse {
  kpis: DashboardKpis;
  companies: CompanyDto[];
  vessels: VesselDto[];
  buckets: BucketDto[];
  logs: TransferLogDto[];
  serverTime: string;
}

export interface BucketDetailsResponse {
  bucket: BucketDto;
  history: TransferLogDto[];
}

export interface VesselDetailsResponse {
  vessel: VesselDto;
  assignedBuckets: BucketDto[];
  history: TransferLogDto[];
}
