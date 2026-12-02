import { Module } from '@nestjs/common';
import { TenantConfigService } from './service/tenant-config.service';

@Module({
  providers: [TenantConfigService],
  exports: [TenantConfigService],
})
export class TenantDatabaseModule {}
