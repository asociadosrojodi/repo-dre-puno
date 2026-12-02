import { Module } from '@nestjs/common';
import { NestjsFormDataModule } from 'nestjs-form-data';
import { AuthModule } from '../auth/auth.module';
import { DashboardController } from './controllers/dashboard.controller';
import { DashboardDetailsService } from './services/dashboard-details.service';
import { DashboardDownloadService } from './services/dashboard-download.service';
import { DashboardService } from './services/dashboard.service';
import { DashboardMoreService } from './services/dashboard-more.service';

@Module({
  imports: [NestjsFormDataModule, AuthModule],
  controllers: [DashboardController],
  providers: [
    DashboardService,
    DashboardMoreService,
    DashboardDetailsService,
    DashboardDownloadService,
  ],
})
export class DashboardModule {}
