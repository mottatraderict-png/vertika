import { Controller, Get, Param, Post, Query, NotFoundException } from '@nestjs/common';
import { ConversationService } from './conversation.service';

@Controller('api/conversations')
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Get()
  findAll(@Query('status') status?: string) {
    const tenantId = process.env.DEFAULT_TENANT_ID || 'demo-tenant';
    return this.conversationService.findAll(tenantId, status);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const conversation = await this.conversationService.findOne(id);
    if (!conversation) throw new NotFoundException('Conversa não encontrada');
    return conversation;
  }

  @Post(':id/takeover')
  async takeover(@Param('id') id: string) {
    const conversation = await this.conversationService.findOne(id);
    if (!conversation) throw new NotFoundException('Conversa não encontrada');
    return this.conversationService.takeover(id);
  }
}
