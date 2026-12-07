import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditEventType, LocationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BucketsService } from '../buckets/buckets.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { mapTransferLogDto } from '../common/mappers';

@Injectable()
export class TransfersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bucketsService: BucketsService,
  ) {}

  async executeTransfer(dto: CreateTransferDto) {
    const transferDate = new Date(dto.transferDatetime);
    if (Number.isNaN(transferDate.getTime())) {
      throw new BadRequestException('Invalid Date & Time of Transfer.');
    }

    await this.prisma.$transaction(async (tx) => {
      const bucket = await tx.bucket.findUnique({
        where: { id: dto.bucketId },
        include: { vessel: { include: { company: true } } },
      });

      if (!bucket) {
        throw new NotFoundException(`Bucket #${dto.bucketId} not found.`);
      }
      if (bucket.isArchived) {
        throw new BadRequestException('Archived buckets cannot be transferred. Restore the bucket first.');
      }

      const fromLabel =
        bucket.locationType === LocationType.VESSEL && bucket.vessel
          ? `${bucket.vessel.name} (${bucket.vessel.company.name})`
          : bucket.locationType === LocationType.REPAIR_BAY
            ? 'Repair Bay / Maintenance'
            : 'Main Yard / Warehouse';

      const { resolvedVesselId, status: nextStatus, locationLabel: toLabel } =
        await this.bucketsService.resolveLocationAndStatus(
          tx,
          dto.toLocationType,
          dto.toVesselId,
          dto.condition,
          dto.statusOverride,
        );

      const isSameLocation =
        bucket.locationType === dto.toLocationType &&
        (bucket.vesselId ?? null) === (resolvedVesselId ?? null);

      if (isSameLocation && bucket.status === nextStatus) {
        throw new BadRequestException(
          `Single-Location Integrity Rule: Bucket ${bucket.bucketCode} is already assigned to ${toLabel}. Select a different destination.`,
        );
      }

      // Atomically overwrite the single active location & status
      await tx.bucket.update({
        where: { id: bucket.id },
        data: {
          locationType: dto.toLocationType,
          vesselId: resolvedVesselId,
          status: nextStatus,
          condition: dto.condition,
        },
      });

      // Append immutable movement audit log
      await tx.transferLog.create({
        data: {
          bucketId: bucket.id,
          bucketCode: bucket.bucketCode,
          eventType: AuditEventType.TRANSFER,
          fromLocationType: bucket.locationType,
          fromVesselId: bucket.vesselId,
          fromLocationLabel: fromLabel,
          toLocationType: dto.toLocationType,
          toVesselId: resolvedVesselId,
          toLocationLabel: toLabel,
          transferDatetime: transferDate,
          condition: dto.condition,
          statusAfter: nextStatus,
          authorizedBy: dto.authorizedBy.trim(),
          remarks: dto.remarks?.trim() ?? '',
        },
      });
    });

    return this.bucketsService.getBucketDetails(dto.bucketId);
  }

  async searchLogs(q?: string) {
    const trimmed = q?.trim() ?? '';
    const logs = await this.prisma.transferLog.findMany({
      where: trimmed
        ? {
            OR: [
              { bucketCode: { contains: trimmed, mode: 'insensitive' } },
              { fromLocationLabel: { contains: trimmed, mode: 'insensitive' } },
              { toLocationLabel: { contains: trimmed, mode: 'insensitive' } },
              { authorizedBy: { contains: trimmed, mode: 'insensitive' } },
              { remarks: { contains: trimmed, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: [{ transferDatetime: 'desc' }, { id: 'desc' }],
      take: 500,
    });

    return { logs: logs.map(mapTransferLogDto) };
  }
}
