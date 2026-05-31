import { Module } from '@nestjs/common';
import { ZAPIService } from './zapi.service';

@Module({
  providers: [ZAPIService],
  exports: [ZAPIService],
})
export class ZAPIModule {}
