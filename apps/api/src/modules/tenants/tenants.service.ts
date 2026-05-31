import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TenantsService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id } });
    if (!tenant) throw new NotFoundException(`Tenant ${id} não encontrado`);
    return tenant;
  }

  findDefault() {
    const id = process.env.DEFAULT_TENANT_ID || 'demo-tenant';
    return this.findById(id);
  }
}
