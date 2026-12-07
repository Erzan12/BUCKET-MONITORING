import { BucketDto, BucketStatus, TransferLogDto } from '@/types/fleetbucket';

export function formatStatusLabel(status: BucketStatus | string): string {
  switch (status) {
    case 'DEPLOYED':
      return 'Deployed';
    case 'AVAILABLE':
      return 'Available';
    case 'MAINTENANCE':
      return 'Under Repair';
    case 'DAMAGED':
      return 'Damaged / Condemned';
    default:
      return status;
  }
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function nowLocalDatetimeInput(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsvFile(filename: string, headers: string[], rows: unknown[][]): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportBucketsToCsv(buckets: BucketDto[]): void {
  const dateSuffix = new Date().toISOString().slice(0, 10);
  downloadCsvFile(
    `fleetbucket-inventory-${dateSuffix}.csv`,
    [
      'Bucket ID',
      'Serial / Tag',
      'Bucket Type',
      'Capacity (m3)',
      'Tare Weight (kg)',
      'Status',
      'Condition',
      'Location Type',
      'Current Location / Vessel',
      'Shipping Company',
      'Last Updated',
      'Notes',
    ],
    buckets.map((b) => [
      b.bucketCode,
      b.serialTag,
      b.bucketType,
      b.capacityM3,
      b.tareWeightKg,
      formatStatusLabel(b.status),
      b.condition,
      b.locationType,
      b.currentLocationDisplay,
      b.companyName ?? 'Shore Facility',
      b.updatedAt,
      b.notes,
    ]),
  );
}

export function exportLogsToCsv(logs: TransferLogDto[]): void {
  const dateSuffix = new Date().toISOString().slice(0, 10);
  downloadCsvFile(
    `fleetbucket-audit-logs-${dateSuffix}.csv`,
    [
      'Log ID',
      'Transfer Date/Time',
      'Event Type',
      'Bucket ID',
      'From Location',
      'To Location',
      'Condition',
      'Status After',
      'Authorized By',
      'Remarks',
    ],
    logs.map((l) => [
      l.id,
      l.transferDatetime,
      l.eventType,
      l.bucketCode,
      l.fromLocationLabel,
      l.toLocationLabel,
      l.condition,
      formatStatusLabel(l.statusAfter),
      l.authorizedBy,
      l.remarks,
    ]),
  );
}
