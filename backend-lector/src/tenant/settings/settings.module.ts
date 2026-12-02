import { StorageService } from '@/common/services/storage.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { forwardRef, Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { NestjsFormDataModule } from 'nestjs-form-data';
import { StudentEntity } from '../auth/entities/student.entity';
import { PersonEntity } from '../shared/entities/person.entity';
import { ProfileController } from './controllers/profile.controller';
import { PublicController } from './controllers/public.controller';
import { SettingsEntity } from './entities/settings.entity';
import { ProfileService } from './services/profile.service';
import { PublicService } from './services/public.service';
import { SettingsService } from './services/settings.service';
import { SupportController } from './controllers/support.controller';
import { SupportService } from './services/support.service';
import { AsyncContextStorage } from '@/common/utils/async-local-storage';
import { ShortcutsEntity } from './entities/shortcuts.entity';

@Module({
  imports: [
    SequelizeModule.forFeature(
      [StudentEntity, SettingsEntity, PersonEntity, ShortcutsEntity],
      ConnectionEnum.TENANT_CONNECTION,
    ),
    NestjsFormDataModule,
  ],
  controllers: [ProfileController, PublicController, SupportController],
  providers: [
    SettingsService,
    ProfileService,
    StorageService,
    PublicService,
    SupportService,
    AsyncContextStorage,
  ],
  exports: [SettingsService],
})
export class SettingsModule {}
