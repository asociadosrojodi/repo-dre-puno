import { Module } from '@nestjs/common';
import { PdfViewerController } from './controllers/manage.controller';
import { EncryptService } from './services/encrypt.service';
import { PdfViewerService } from './services/pdf-viewer.service';
import { PdfService } from './services/pdf.service';
import {HttpModule} from '@nestjs/axios'
import { SettingsModule } from '../settings/settings.module';
import { AsyncContextStorage } from '@/common/utils/async-local-storage';
@Module({
  controllers: [
    PdfViewerController,
  ],
  imports: [
    HttpModule,
    SettingsModule
  ],
  providers: [
    PdfViewerService,
    EncryptService,
    PdfService,
    AsyncContextStorage
  ]
})
export class PdfViewerModule { }
