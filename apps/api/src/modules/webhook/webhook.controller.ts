import { Controller, Post, Body, Headers, HttpCode, Logger, BadRequestException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { ZApiWebhookPayload } from './dto/zapi-webhook.dto';

export interface MessageJobData {
  tenantId: string;
  phone: string;
  message: string;
}

@Controller('webhook')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(@InjectQueue('process-message') private readonly messageQueue: Queue) {}

  @Post('zapi')
  @HttpCode(200)
  async receiveZApi(
    @Body() payload: ZApiWebhookPayload,
    @Headers('x-imobia-token') token?: string,
  ) {
    // Valida token se configurado
    const expectedToken = process.env.WEBHOOK_TOKEN;
    if (expectedToken && token !== expectedToken) {
      throw new BadRequestException('Token inválido');
    }

    // Ignora mensagens enviadas pelo bot
    if (payload.fromMe) return { ok: true };

    // Só processa texto
    if (payload.type !== 'ReceivedCallback' && payload.type !== 'MessageReceived') {
      return { ok: true };
    }

    const message = payload.body || payload.text?.message || '';
    if (!message.trim()) return { ok: true };

    const tenantId = process.env.DEFAULT_TENANT_ID || 'demo-tenant';
    const phone = payload.phone.replace(/\D/g, '');

    this.logger.log(`Webhook recebido de ${phone}: ${message.substring(0, 60)}`);

    await this.messageQueue.add(
      'process',
      { tenantId, phone, message },
      { removeOnComplete: 100, removeOnFail: 50 },
    );

    return { ok: true };
  }

  // Endpoint de teste para simular mensagem sem Z-API real
  @Post('test')
  @HttpCode(200)
  async testMessage(@Body() body: { phone: string; message: string }) {
    const tenantId = process.env.DEFAULT_TENANT_ID || 'demo-tenant';
    const phone = (body.phone || '5546999990000').replace(/\D/g, '');
    const message = body.message || 'oi';

    this.logger.log(`[TEST] Mensagem de ${phone}: ${message}`);

    await this.messageQueue.add(
      'process',
      { tenantId, phone, message },
      { removeOnComplete: 100, removeOnFail: 50 },
    );

    return { ok: true, queued: true };
  }
}
