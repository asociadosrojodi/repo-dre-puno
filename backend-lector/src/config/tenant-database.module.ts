import { Module } from '@nestjs/common';
import { TenantConfigService } from './service/tenant-config.service';

@Module({
  imports: [],
  providers: [TenantConfigService],
  exports: [TenantConfigService],
})
export class TenantDatabaseModule { }
