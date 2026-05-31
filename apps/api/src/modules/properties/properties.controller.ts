import { Controller, Get, Param, Query, NotFoundException } from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { FilterPropertiesDto } from './dto/filter-properties.dto';

@Controller('api/properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Get()
  findAll(@Query() filters: FilterPropertiesDto) {
    const tenantId = process.env.DEFAULT_TENANT_ID || 'demo-tenant';
    return this.propertiesService.findAll(tenantId, filters);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const property = await this.propertiesService.findOne(id);
    if (!property) throw new NotFoundException('Imóvel não encontrado');
    return property;
  }
}
