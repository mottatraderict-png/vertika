import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class ZAPIService {
  private readonly logger = new Logger(ZAPIService.name);

  async sendText(phone: string, text: string, tenant: { zapiInstance?: string; zapiToken?: string }): Promise<void> {
    const instanceId = tenant.zapiInstance || process.env.ZAPI_INSTANCE_ID;
    const token = tenant.zapiToken || process.env.ZAPI_TOKEN;
    const clientToken = process.env.ZAPI_CLIENT_TOKEN;
    const baseUrl = process.env.ZAPI_BASE_URL || 'https://api.z-api.io';

    if (!instanceId || !token) {
      this.logger.warn(`Z-API não configurado — mensagem NÃO enviada para ${phone}: ${text.substring(0, 80)}`);
      return;
    }

    const url = `${baseUrl}/instances/${instanceId}/token/${token}/send-text`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(clientToken ? { 'client-token': clientToken } : {}),
        },
        body: JSON.stringify({ phone, message: text }),
      });

      if (!response.ok) {
        const body = await response.text();
        this.logger.error(`Z-API erro ${response.status}: ${body}`);
      } else {
        this.logger.log(`Mensagem enviada para ${phone}`);
      }
    } catch (err) {
      this.logger.error(`Falha ao enviar via Z-API: ${err.message}`);
    }
  }
}
