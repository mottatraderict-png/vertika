import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { ConversationService } from '../conversation/conversation.service';
import { PropertiesService } from '../properties/properties.service';
import { AIService } from '../ai/ai.service';
import { ZAPIService } from '../zapi/zapi.service';
import { TenantsService } from '../tenants/tenants.service';
import { MessageJobData } from './webhook.controller';

@Processor('process-message')
export class MessageProcessor extends WorkerHost {
  private readonly logger = new Logger(MessageProcessor.name);

  constructor(
    private readonly conversationService: ConversationService,
    private readonly propertiesService: PropertiesService,
    private readonly aiService: AIService,
    private readonly zapiService: ZAPIService,
    private readonly tenantsService: TenantsService,
  ) {
    super();
  }

  async process(job: Job<MessageJobData>): Promise<void> {
    const { tenantId, phone, message } = job.data;
    this.logger.log(`Processando mensagem de ${phone}`);

    try {
      const [conversation, tenant] = await Promise.all([
        this.conversationService.findOrCreate(tenantId, phone),
        this.tenantsService.findById(tenantId),
      ]);

      // Se já está em HANDOFF, não processa — humano está atendendo
      if (conversation.status === 'HANDOFF') {
        this.logger.log(`Conversa ${conversation.id} em HANDOFF, ignorando.`);
        return;
      }

      await this.conversationService.saveMessage(conversation.id, 'INBOUND', message);

      const history = await this.conversationService.getHistory(conversation.id, 20);

      const aiResponse = await this.aiService.chat(
        history,
        (toolName, input) => this.executeTool(toolName, input, tenantId, conversation.id),
        tenant.name,
      );

      await this.conversationService.saveMessage(conversation.id, 'OUTBOUND', aiResponse);
      await this.zapiService.sendText(phone, aiResponse, tenant);

      this.logger.log(`Resposta enviada para ${phone}`);
    } catch (err) {
      this.logger.error(`Erro ao processar mensagem de ${phone}: ${err.message}`, err.stack);
      throw err; // BullMQ vai retentar
    }
  }

  private async executeTool(
    toolName: string,
    input: Record<string, unknown>,
    tenantId: string,
    conversationId: string,
  ): Promise<unknown> {
    if (toolName === 'buscar_imoveis') {
      const results = await this.propertiesService.search(tenantId, input as any);
      if (results.length === 0) {
        return { found: 0, message: 'Nenhum imóvel encontrado com esses filtros. Tente ampliar a busca.' };
      }
      return { found: results.length, properties: results };
    }

    if (toolName === 'transferir_corretor') {
      const { reason, propertyCode } = input as { reason: string; propertyCode?: string };
      await this.conversationService.transfer(conversationId, reason, propertyCode);
      return { success: true };
    }

    throw new Error(`Ferramenta desconhecida: ${toolName}`);
  }
}
