import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { TenantDatabaseModule } from '@/config/tenant-database.module';
import { TenantConfigService } from '@/config/service/tenant-config.service';
import { AuthModule } from './auth/auth.module';
import { BookModule } from './book/book.module';
import { SettingsModule } from './settings/settings.module';
import { PdfViewerModule } from './pdf-viewer/pdf-viewer.module';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      name: ConnectionEnum.TENANT_CONNECTION,
      imports: [TenantDatabaseModule],
      useExisting: TenantConfigService,
    }),
    AuthModule,
    BookModule,
    SettingsModule,
    PdfViewerModule,
  ],
  providers: [],
})
export class TenantModule { }
