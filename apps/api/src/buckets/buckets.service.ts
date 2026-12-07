import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditEventType, BucketStatus, LocationType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ArchiveBucketDto, CreateBucketDto, UpdateBucketDto } from './dto/buckets.dto';
import {
  mapBucketDto,
  mapCompanyDto,
  mapTransferLogDto,
  mapVesselDto,
} from '../common/mappers';

@Injectable()
export class BucketsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardState() {
    const [companies, vessels, buckets, logs] = await Promise.all([
      this.prisma.company.findMany({
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      }),
      this.prisma.vessel.findMany({
        include: { company: true },
        orderBy: [{ company: { sortOrder: 'asc' } }, { id: 'asc' }],
      }),
      this.prisma.bucket.findMany({
        include: { vessel: { include: { company: true } } },
        orderBy: { bucketCode: 'asc' },
      }),
      this.prisma.transferLog.findMany({
        orderBy: [{ transferDatetime: 'desc' }, { id: 'desc' }],
        take: 300,
      }),
    ]);

    let totalActive = 0;
    let deployed = 0;
    let available = 0;
    let maintenance = 0;
    let damaged = 0;
    let archivedCount = 0;
    const activeVesselsWithBuckets = new Set<number>();

    for (const b of buckets) {
      if (b.isArchived) {
        archivedCount++;
        continue;
      }
      totalActive++;
      if (b.status === BucketStatus.DEPLOYED) {
        deployed++;
        if (b.vesselId) activeVesselsWithBuckets.add(b.vesselId);
      } else if (b.status === BucketStatus.AVAILABLE) {
        available++;
      } else if (b.status === BucketStatus.MAINTENANCE) {
        maintenance++;
      } else if (b.status === BucketStatus.DAMAGED) {
        damaged++;
      }
    }

    const totalCompanies = companies.filter((c) => !c.isArchived).length;
    const totalVessels = vessels.filter((v) => !v.isArchived).length;

    return {
      kpis: {
        totalActive,
        deployed,
        available,
        maintenance,
        damaged,
        archivedCount,
        totalCompanies,
        totalVessels,
        activeVesselsWithBuckets: activeVesselsWithBuckets.size,
      },
      companies: companies.map(mapCompanyDto),
      vessels: vessels.map(mapVesselDto),
      buckets: buckets.map(mapBucketDto),
      logs: logs.map(mapTransferLogDto),
      serverTime: new Date().toISOString(),
    };
  }

  async getBucketDetails(bucketId: number) {
    const bucket = await this.prisma.bucket.findUnique({
      where: { id: bucketId },
      include: { vessel: { include: { company: true } } },
    });
    if (!bucket) {
      throw new NotFoundException(`Bucket #${bucketId} not found.`);
    }

    const history = await this.prisma.transferLog.findMany({
      where: { bucketId },
      orderBy: [{ transferDatetime: 'desc' }, { id: 'desc' }],
    });

    return {
      bucket: mapBucketDto(bucket),
      history: history.map(mapTransferLogDto),
    };
  }

  async resolveLocationAndStatus(
    tx: Prisma.TransactionClient,
    locationType: LocationType,
    vesselId: number | null | undefined,
    condition: string,
    statusOverride?: string,
  ): Promise<{
    resolvedVesselId: number | null;
    status: BucketStatus;
    locationLabel: string;
  }> {
    const overrideUpper = (statusOverride ?? '').trim().toUpperCase();

    if (locationType === LocationType.VESSEL) {
      if (!vesselId || vesselId <= 0) {
        throw new BadRequestException('Destination Vessel is required when assigning to a vessel.');
      }
      if (condition === 'Damaged' || overrideUpper === 'DAMAGED') {
        throw new BadRequestException(
          'Safety Lock: Damaged or Condemned buckets cannot be deployed onboard a vessel. Route to Repair Bay or Main Yard Quarantine instead.',
        );
      }

      const vessel = await tx.vessel.findUnique({
        where: { id: vesselId },
        include: { company: true },
      });
      if (!vessel) {
        throw new NotFoundException('Destination vessel does not exist.');
      }
      if (vessel.isArchived) {
        throw new BadRequestException('Cannot deploy a bucket to an archived vessel.');
      }

      return {
        resolvedVesselId: vessel.id,
        status: BucketStatus.DEPLOYED,
        locationLabel: `${vessel.name} (${vessel.company.name})`,
      };
    }

    if (locationType === LocationType.REPAIR_BAY) {
      const isDamaged = overrideUpper === 'DAMAGED';
      return {
        resolvedVesselId: null,
        status: isDamaged ? BucketStatus.DAMAGED : BucketStatus.MAINTENANCE,
        locationLabel: isDamaged
          ? 'Repair Bay (Condemned / Beyond Repair)'
          : 'Repair Bay / Maintenance',
      };
    }

    // LocationType.YARD
    const isDamaged = condition === 'Damaged' || overrideUpper === 'DAMAGED';
    return {
      resolvedVesselId: null,
      status: isDamaged ? BucketStatus.DAMAGED : BucketStatus.AVAILABLE,
      locationLabel: isDamaged
        ? 'Main Yard / Warehouse (Condemned Quarantine)'
        : 'Main Yard / Warehouse',
    };
  }

  async createBucket(dto: CreateBucketDto) {
    const bucketCode = dto.bucketCode.trim().toUpperCase();
    const serialTag = dto.serialTag.trim().toUpperCase();
    const bucketType = dto.bucketType.trim();
    const condition = dto.condition ?? 'Good';
    const locationType = dto.locationType ?? LocationType.YARD;
    const authorizedBy = dto.authorizedBy.trim();
    const notes = dto.notes?.trim() ?? '';

    const newBucketId = await this.prisma.$transaction(async (tx) => {
      const dupCode = await tx.bucket.findFirst({
        where: { bucketCode: { equals: bucketCode, mode: 'insensitive' } },
      });
      if (dupCode) {
        throw new ConflictException(`Bucket ID "${bucketCode}" already exists.`);
      }

      const dupTag = await tx.bucket.findFirst({
        where: { serialTag: { equals: serialTag, mode: 'insensitive' } },
      });
      if (dupTag) {
        throw new ConflictException(`Serial / Tag "${serialTag}" is already assigned to another bucket.`);
      }

      const { resolvedVesselId, status, locationLabel } = await this.resolveLocationAndStatus(
        tx,
        locationType,
        dto.vesselId,
        condition,
        dto.statusOverride,
      );

      const created = await tx.bucket.create({
        data: {
          bucketCode,
          serialTag,
          bucketType,
          capacityM3: Math.round(dto.capacityM3 * 100) / 100,
          tareWeightKg: dto.tareWeightKg ?? 0,
          locationType,
          vesselId: resolvedVesselId,
          status,
          condition,
          notes,
        },
      });

      await tx.transferLog.create({
        data: {
          bucketId: created.id,
          bucketCode: created.bucketCode,
          eventType: AuditEventType.CREATED,
          fromLocationType: null,
          fromVesselId: null,
          fromLocationLabel: 'Asset Registration',
          toLocationType: locationType,
          toVesselId: resolvedVesselId,
          toLocationLabel: locationLabel,
          transferDatetime: new Date(),
          condition,
          statusAfter: status,
          authorizedBy,
          remarks: notes || 'Initial asset registration into FleetBucket.',
        },
      });

      return created.id;
    });

    return this.getBucketDetails(newBucketId);
  }

  async updateBucket(bucketId: number, dto: UpdateBucketDto) {
    const bucketCode = dto.bucketCode.trim().toUpperCase();
    const serialTag = dto.serialTag.trim().toUpperCase();
    const bucketType = dto.bucketType.trim();
    const authorizedBy = dto.authorizedBy.trim();
    const requestedStatus = (dto.status ?? '').trim().toUpperCase();

    await this.prisma.$transaction(async (tx) => {
      const existing = await tx.bucket.findUnique({
        where: { id: bucketId },
        include: { vessel: { include: { company: true } } },
      });
      if (!existing) throw new NotFoundException('Bucket not found.');

      const dupCode = await tx.bucket.findFirst({
        where: {
          bucketCode: { equals: bucketCode, mode: 'insensitive' },
          id: { not: bucketId },
        },
      });
      if (dupCode) throw new ConflictException(`Bucket ID "${bucketCode}" is already used by another asset.`);

      const dupTag = await tx.bucket.findFirst({
        where: {
          serialTag: { equals: serialTag, mode: 'insensitive' },
          id: { not: bucketId },
        },
      });
      if (dupTag) throw new ConflictException(`Serial / Tag "${serialTag}" is already used by another asset.`);

      let nextStatus: BucketStatus;
      if (existing.locationType === LocationType.VESSEL) {
        if (dto.condition === 'Damaged' || requestedStatus === 'DAMAGED') {
          throw new BadRequestException(
            'Single-Location & Safety Rule: Active vessel buckets cannot be marked Damaged/Condemned while onboard. Transfer the bucket off to Repair Bay or Main Yard Quarantine first.',
          );
        }
        nextStatus = BucketStatus.DEPLOYED;
      } else if (existing.locationType === LocationType.YARD) {
        nextStatus =
          requestedStatus === 'DAMAGED' || dto.condition === 'Damaged'
            ? BucketStatus.DAMAGED
            : BucketStatus.AVAILABLE;
      } else {
        nextStatus = requestedStatus === 'DAMAGED' ? BucketStatus.DAMAGED : BucketStatus.MAINTENANCE;
      }

      const locationLabel =
        existing.locationType === LocationType.VESSEL && existing.vessel
          ? `${existing.vessel.name} (${existing.vessel.company.name})`
          : existing.locationType === LocationType.REPAIR_BAY
            ? 'Repair Bay / Maintenance'
            : 'Main Yard / Warehouse';

      const eventType =
        nextStatus !== existing.status || dto.condition !== existing.condition
          ? AuditEventType.STATUS_UPDATE
          : AuditEventType.EDITED;

      await tx.bucket.update({
        where: { id: bucketId },
        data: {
          bucketCode,
          serialTag,
          bucketType,
          capacityM3: Math.round(dto.capacityM3 * 100) / 100,
          tareWeightKg: dto.tareWeightKg ?? existing.tareWeightKg,
          condition: dto.condition,
          status: nextStatus,
          notes: dto.notes !== undefined ? dto.notes.trim() : existing.notes,
        },
      });

      await tx.transferLog.create({
        data: {
          bucketId,
          bucketCode,
          eventType,
          fromLocationType: existing.locationType,
          fromVesselId: existing.vesselId,
          fromLocationLabel: locationLabel,
          toLocationType: existing.locationType,
          toVesselId: existing.vesselId,
          toLocationLabel: locationLabel,
          transferDatetime: new Date(),
          condition: dto.condition,
          statusAfter: nextStatus,
          authorizedBy,
          remarks: dto.remarks?.trim() || 'Updated bucket specifications / condition.',
        },
      });
    });

    return this.getBucketDetails(bucketId);
  }

  async toggleArchiveBucket(bucketId: number, dto: ArchiveBucketDto) {
    await this.prisma.$transaction(async (tx) => {
      const existing = await tx.bucket.findUnique({
        where: { id: bucketId },
        include: { vessel: { include: { company: true } } },
      });
      if (!existing) throw new NotFoundException('Bucket not found.');

      if (dto.archive && existing.locationType === LocationType.VESSEL) {
        throw new BadRequestException(
          'Single-Location Integrity Rule: Cannot archive a bucket while deployed onboard a vessel. Transfer it back to Main Yard or Repair Bay first.',
        );
      }

      const locationLabel =
        existing.locationType === LocationType.REPAIR_BAY
          ? 'Repair Bay / Maintenance'
          : 'Main Yard / Warehouse';

      await tx.bucket.update({
        where: { id: bucketId },
        data: { isArchived: dto.archive },
      });

      await tx.transferLog.create({
        data: {
          bucketId,
          bucketCode: existing.bucketCode,
          eventType: dto.archive ? AuditEventType.ARCHIVED : AuditEventType.RESTORED,
          fromLocationType: existing.locationType,
          fromVesselId: existing.vesselId,
          fromLocationLabel: locationLabel,
          toLocationType: existing.locationType,
          toVesselId: existing.vesselId,
          toLocationLabel: locationLabel,
          transferDatetime: new Date(),
          condition: existing.condition,
          statusAfter: existing.status,
          authorizedBy: dto.authorizedBy.trim(),
          remarks:
            dto.remarks?.trim() ||
            (dto.archive ? 'Asset archived from active inventory.' : 'Asset restored to active inventory.'),
        },
      });
    });

    return this.getBucketDetails(bucketId);
  }
}
