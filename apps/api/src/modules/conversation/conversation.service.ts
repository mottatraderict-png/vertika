import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ConversationService {
  constructor(private readonly prisma: PrismaService) {}

  async findOrCreate(tenantId: string, phone: string) {
    return this.prisma.conversation.upsert({
      where: { tenantId_phone: { tenantId, phone } },
      update: {},
      create: { tenantId, phone },
    });
  }

  async saveMessage(
    conversationId: string,
    direction: 'INBOUND' | 'OUTBOUND',
    content: string,
    metadata?: Record<string, unknown>,
  ) {
    const [message] = await Promise.all([
      this.prisma.message.create({
        data: { conversationId, direction, content, metadata: metadata as any },
      }),
      this.prisma.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: new Date() },
      }),
    ]);
    return message;
  }

  async getHistory(conversationId: string, limit = 20) {
    const messages = await this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });

    return messages.map((m) => ({
      role: m.direction === 'INBOUND' ? ('user' as const) : ('assistant' as const),
      content: m.content,
    }));
  }

  async transfer(conversationId: string, reason: string, propertyCode?: string) {
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { status: 'HANDOFF' },
    });
    await this.prisma.message.create({
      data: {
        conversationId,
        direction: 'OUTBOUND',
        content: 'Já já um corretor vai te chamar aqui mesmo, ok? 😊',
        metadata: { type: 'handoff', reason, propertyCode } as any,
      },
    });
  }

  async findAll(tenantId: string, status?: string) {
    return this.prisma.conversation.findMany({
      where: { tenantId, ...(status ? { status: status as any } : {}) },
      orderBy: { lastMessageAt: 'desc' },
      include: {
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
        _count: { select: { messages: true } },
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.conversation.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
  }

  async takeover(id: string) {
    return this.prisma.conversation.update({
      where: { id },
      data: { status: 'HANDOFF' },
    });
  }
}
