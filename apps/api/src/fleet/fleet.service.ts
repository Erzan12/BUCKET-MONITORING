import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCompanyDto, CreateVesselDto, UpdateCompanyDto, UpdateVesselDto } from './dto/fleet.dto';
import { mapBucketDto, mapCompanyDto, mapTransferLogDto, mapVesselDto } from '../common/mappers';

@Injectable()
export class FleetService {
  constructor(private readonly prisma: PrismaService) {}

  async getVesselDetails(vesselId: number) {
    const vessel = await this.prisma.vessel.findUnique({
      where: { id: vesselId },
      include: { company: true },
    });
    if (!vessel) {
      throw new NotFoundException(`Vessel #${vesselId} not found.`);
    }

    const assignedBuckets = await this.prisma.bucket.findMany({
      where: { vesselId, isArchived: false },
      include: { vessel: { include: { company: true } } },
      orderBy: { bucketCode: 'asc' },
    });

    const history = await this.prisma.transferLog.findMany({
      where: {
        OR: [{ fromVesselId: vesselId }, { toVesselId: vesselId }],
      },
      orderBy: [{ transferDatetime: 'desc' }, { id: 'desc' }],
    });

    return {
      vessel: mapVesselDto(vessel),
      assignedBuckets: assignedBuckets.map(mapBucketDto),
      history: history.map(mapTransferLogDto),
    };
  }

  async createCompany(dto: CreateCompanyDto) {
    const name = dto.name.trim();
    const code = dto.code.trim().toUpperCase();

    const duplicate = await this.prisma.company.findFirst({
      where: {
        OR: [
          { name: { equals: name, mode: 'insensitive' } },
          { code: { equals: code, mode: 'insensitive' } },
        ],
      },
    });
    if (duplicate) {
      throw new ConflictException(`A shipping company with name "${name}" or code "${code}" already exists.`);
    }

    const agg = await this.prisma.company.aggregate({ _max: { sortOrder: true } });
    const nextOrder = (agg._max.sortOrder ?? 0) + 1;

    const created = await this.prisma.company.create({
      data: { name, code, sortOrder: nextOrder },
    });
    return mapCompanyDto(created);
  }

  async updateCompany(companyId: number, dto: UpdateCompanyDto) {
    const existing = await this.prisma.company.findUnique({ where: { id: companyId } });
    if (!existing) throw new NotFoundException('Shipping company not found.');

    if (dto.isArchived) {
      const deployedCount = await this.prisma.bucket.count({
        where: {
          isArchived: false,
          vessel: { companyId },
        },
      });
      if (deployedCount > 0) {
        throw new BadRequestException(
          'Single-Location Integrity Rule: Cannot archive a company while buckets are deployed onboard its vessels.',
        );
      }
    }

    const updated = await this.prisma.company.update({
      where: { id: companyId },
      data: {
        name: dto.name?.trim() ?? existing.name,
        code: dto.code?.trim().toUpperCase() ?? existing.code,
        isArchived: dto.isArchived ?? existing.isArchived,
      },
    });
    return mapCompanyDto(updated);
  }

  async createVessel(dto: CreateVesselDto) {
    const company = await this.prisma.company.findFirst({
      where: { id: dto.companyId, isArchived: false },
    });
    if (!company) throw new NotFoundException('Selected shipping company does not exist or is archived.');

    const name = dto.name.trim();
    const dup = await this.prisma.vessel.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } },
    });
    if (dup) throw new ConflictException(`Vessel "${name}" already exists in the fleet roster.`);

    const inferredType =
      dto.vesselType ??
      (name.toUpperCase().startsWith('M/T')
        ? 'M/T'
        : name.toUpperCase().startsWith('BARGE')
          ? 'Barge'
          : 'M/V');

    const created = await this.prisma.vessel.create({
      data: {
        companyId: dto.companyId,
        name,
        vesselType: inferredType,
        callSign: dto.callSign?.trim().toUpperCase() ?? '',
      },
      include: { company: true },
    });

    return { vessel: mapVesselDto(created) };
  }

  async updateVessel(vesselId: number, dto: UpdateVesselDto) {
    const existing = await this.prisma.vessel.findUnique({ where: { id: vesselId } });
    if (!existing) throw new NotFoundException('Vessel not found.');

    if (dto.isArchived) {
      const activeBuckets = await this.prisma.bucket.count({
        where: { vesselId, isArchived: false },
      });
      if (activeBuckets > 0) {
        throw new BadRequestException(
          `Single-Location Integrity Rule: Cannot archive "${existing.name}" while ${activeBuckets} bucket(s) are deployed onboard.`,
        );
      }
    }

    if (dto.name) {
      const dup = await this.prisma.vessel.findFirst({
        where: {
          name: { equals: dto.name.trim(), mode: 'insensitive' },
          id: { not: vesselId },
        },
      });
      if (dup) throw new ConflictException(`Another vessel named "${dto.name.trim()}" already exists.`);
    }

    const updated = await this.prisma.vessel.update({
      where: { id: vesselId },
      data: {
        companyId: dto.companyId ?? existing.companyId,
        name: dto.name?.trim() ?? existing.name,
        vesselType: dto.vesselType ?? existing.vesselType,
        callSign: dto.callSign !== undefined ? dto.callSign.trim().toUpperCase() : existing.callSign,
        isArchived: dto.isArchived ?? existing.isArchived,
      },
      include: { company: true },
    });

    return { vessel: mapVesselDto(updated) };
  }
}
