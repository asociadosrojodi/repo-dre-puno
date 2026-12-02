import { Module } from '@nestjs/common';
import { BookModule } from './book/book.module';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { TenantDatabaseModule } from '@/config/tenant-database.module';
import { TenantConfigService } from '@/config/service/tenant-config.service';
import { SettingsModule } from './settings/settings.module';
import { AuthModule } from './auth/auth.module';
import { StudentModule } from './student/student.module';
import { SharedModule } from './shared/shared.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ReportModule } from './reports/report.module';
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
    StudentModule,
    SharedModule,
    DashboardModule,
    ReportModule,
  ]
})
export class TenantModule {}
