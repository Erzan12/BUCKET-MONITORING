import {
  BucketDetailsResponse,
  CompanyDto,
  DashboardStateResponse,
  LocationType,
  VesselDetailsResponse,
} from '@/types/fleetbucket';
import { previewFallbackApi } from './fallback-store';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');

export type BackendMode = 'supabase-live' | 'preview-fallback';

let currentMode: BackendMode = 'supabase-live';

export function getBackendMode(): BackendMode {
  return currentMode;
}

async function fetchApi<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `API error (${res.status})`);
  }
  return data as T;
}

function isNetworkUnreachable(err: unknown): boolean {
  return err instanceof TypeError;
}

export const fleetBucketApi = {
  async getDashboardState(): Promise<{ data: DashboardStateResponse; mode: BackendMode }> {
    try {
      const data = await fetchApi<DashboardStateResponse>('GET', '/api/state');
      currentMode = 'supabase-live';
      return { data, mode: currentMode };
    } catch (err) {
      if (isNetworkUnreachable(err)) {
        currentMode = 'preview-fallback';
        return { data: previewFallbackApi.getState(), mode: currentMode };
      }
      throw err;
    }
  },

  async getBucketDetails(id: number): Promise<BucketDetailsResponse> {
    if (currentMode === 'preview-fallback') return previewFallbackApi.getBucketDetails(id);
    return fetchApi<BucketDetailsResponse>('GET', `/api/buckets/${id}`);
  },

  async getVesselDetails(id: number): Promise<VesselDetailsResponse> {
    if (currentMode === 'preview-fallback') return previewFallbackApi.getVesselDetails(id);
    return fetchApi<VesselDetailsResponse>('GET', `/api/vessels/${id}`);
  },

  async executeTransfer(payload: {
    bucketId: number;
    toLocationType: LocationType;
    toVesselId?: number | null;
    statusOverride?: string;
    transferDatetime: string;
    condition: string;
    authorizedBy: string;
    remarks?: string;
  }): Promise<BucketDetailsResponse> {
    if (currentMode === 'preview-fallback') return previewFallbackApi.transferBucket(payload);
    return fetchApi<BucketDetailsResponse>('POST', '/api/transfers', payload);
  },

  async createBucket(payload: {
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
  }): Promise<BucketDetailsResponse> {
    if (currentMode === 'preview-fallback') return previewFallbackApi.createBucket(payload);
    return fetchApi<BucketDetailsResponse>('POST', '/api/buckets', payload);
  },

  async updateBucket(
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
  ): Promise<BucketDetailsResponse> {
    if (currentMode === 'preview-fallback') return previewFallbackApi.updateBucket(id, payload);
    return fetchApi<BucketDetailsResponse>('PUT', `/api/buckets/${id}`, payload);
  },

  async archiveBucket(
    id: number,
    payload: { archive: boolean; authorizedBy: string; remarks?: string },
  ): Promise<BucketDetailsResponse> {
    if (currentMode === 'preview-fallback') return previewFallbackApi.archiveBucket(id, payload);
    return fetchApi<BucketDetailsResponse>('POST', `/api/buckets/${id}/archive`, payload);
  },

  async createCompany(payload: { name: string; code: string }): Promise<CompanyDto> {
    if (currentMode === 'preview-fallback') return previewFallbackApi.createCompany(payload);
    return fetchApi<CompanyDto>('POST', '/api/companies', payload);
  },

  async createVessel(payload: {
    companyId: number;
    name: string;
    vesselType?: string;
    callSign?: string;
  }) {
    if (currentMode === 'preview-fallback') return previewFallbackApi.createVessel(payload);
    return fetchApi('POST', '/api/vessels', payload);
  },
};
