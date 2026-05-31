import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { FilterPropertiesDto } from './dto/filter-properties.dto';

export interface SearchFilters {
  operation?: 'SALE' | 'RENT';
  type?: 'APARTMENT' | 'HOUSE' | 'STUDIO' | 'COMMERCIAL' | 'LAND';
  minBedrooms?: number;
  maxPrice?: number;
  minPrice?: number;
  neighborhood?: string;
  city?: string;
  minParkingSpots?: number;
  amenities?: string[];
}

@Injectable()
export class PropertiesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, filters: FilterPropertiesDto) {
    const where: Prisma.PropertyWhereInput = { tenantId };

    if (filters.active !== undefined) where.active = filters.active;
    if (filters.type) where.type = filters.type as any;
    if (filters.operation) where.operation = filters.operation as any;
    if (filters.city) where.city = { contains: filters.city, mode: 'insensitive' };
    if (filters.neighborhood) where.neighborhood = { contains: filters.neighborhood, mode: 'insensitive' };
    if (filters.minBedrooms) where.bedrooms = { gte: filters.minBedrooms };
    if (filters.minParkingSpots) where.parkingSpots = { gte: filters.minParkingSpots };
    if (filters.maxPrice || filters.minPrice) {
      where.price = {};
      if (filters.maxPrice) (where.price as any).lte = filters.maxPrice;
      if (filters.minPrice) (where.price as any).gte = filters.minPrice;
    }

    return this.prisma.property.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: filters.limit ?? 50,
      skip: filters.offset ?? 0,
    });
  }

  async findOne(id: string) {
    return this.prisma.property.findUnique({ where: { id } });
  }

  async search(tenantId: string, filters: SearchFilters) {
    const where: Prisma.PropertyWhereInput = { tenantId, active: true };

    if (filters.operation) where.operation = filters.operation;
    if (filters.type) where.type = filters.type;
    if (filters.minBedrooms) where.bedrooms = { gte: filters.minBedrooms };
    if (filters.minParkingSpots) where.parkingSpots = { gte: filters.minParkingSpots };
    if (filters.city) where.city = { contains: filters.city, mode: 'insensitive' };
    if (filters.neighborhood) where.neighborhood = { contains: filters.neighborhood, mode: 'insensitive' };

    if (filters.maxPrice || filters.minPrice) {
      where.price = {};
      if (filters.maxPrice) (where.price as any).lte = filters.maxPrice;
      if (filters.minPrice) (where.price as any).gte = filters.minPrice;
    }

    // Se pediu amenities, filtra por qualquer match
    if (filters.amenities && filters.amenities.length > 0) {
      where.amenities = { hasSome: filters.amenities };
    }

    const properties = await this.prisma.property.findMany({
      where,
      take: 5,
      orderBy: filters.maxPrice
        ? { price: 'desc' }
        : { createdAt: 'desc' },
    });

    return properties.map((p) => ({
      code: p.code,
      title: p.title,
      type: p.type,
      operation: p.operation,
      bedrooms: p.bedrooms,
      bathrooms: p.bathrooms,
      parkingSpots: p.parkingSpots,
      areaM2: p.areaM2,
      price: Number(p.price),
      neighborhood: p.neighborhood,
      city: p.city,
      amenities: p.amenities,
      photos: p.photos.slice(0, 1),
      summary: `${p.title} — ${p.bedrooms > 0 ? p.bedrooms + ' quarto(s)' : ''} ${p.areaM2}m² em ${p.neighborhood}/${p.city} por ${p.operation === 'RENT' ? 'R$ ' + Number(p.price).toLocaleString('pt-BR') + '/mês' : 'R$ ' + Number(p.price).toLocaleString('pt-BR')}`.trim(),
    }));
  }
}
