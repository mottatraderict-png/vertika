import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { WebhookController } from './webhook.controller';
import { MessageProcessor } from './webhook.processor';
import { ConversationModule } from '../conversation/conversation.module';
import { PropertiesModule } from '../properties/properties.module';
import { AIModule } from '../ai/ai.module';
import { ZAPIModule } from '../zapi/zapi.module';
import { TenantsModule } from '../tenants/tenants.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'process-message' }),
    ConversationModule,
    PropertiesModule,
    AIModule,
    ZAPIModule,
    TenantsModule,
  ],
  controllers: [WebhookController],
  providers: [MessageProcessor],
})
export class WebhookModule {}
