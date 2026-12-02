import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { NestjsFormDataModule } from 'nestjs-form-data';
import { ProfileController } from './controllers/profile.controller';
import { PublicController } from './controllers/public.controller';
import { SettingsController } from './controllers/settings.controller';
import { UserController } from './controllers/user.controller';
import { ProfileService } from './services/profile.service';
import { PublicService } from './services/public.service';
import { RoleService } from './services/role.service';
import { SettingsService } from './services/settings.service';
import { UserService } from './services/user.service';
import { StorageService } from '@/common/services/storage.service';
import { RoleEntity } from './entities/role.entity';
import { RoleUserEntity } from './entities/role_user.entity';
import { SettingsEntity } from './entities/settings.entity';
import { UserEntity } from './entities/user.entity';
import { UserProfileEntity } from './entities/user_profile.entity';
import { EditionEntity } from '../book/entities/edition.entity';
import { FileEntity } from '../book/entities/file.entity';
import { RoleHelper } from './helpers/role.helper';
import { UserHelper } from './helpers/user.helper';
import { SharedModule } from '../shared/shared.module';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { ShortcutsEntity } from './entities/shortcuts.entity';
import { ShortcutsController } from './controllers/shortcuts.controller';
import { ShortcutsService } from './services/shortcuts.service';

@Module({
  imports: [
    SequelizeModule.forFeature(
      [
        RoleUserEntity,
        RoleEntity,
        SettingsEntity,
        UserProfileEntity,
        UserEntity,
        EditionEntity,
        FileEntity,
        ShortcutsEntity
      ],
      ConnectionEnum.TENANT_CONNECTION,
    ),
    SharedModule,
    NestjsFormDataModule,
  ],
  controllers: [ProfileController, PublicController, SettingsController, UserController, ShortcutsController],
  providers: [
    RoleHelper,
    UserHelper,
    RoleService,
    SettingsService,
    PublicService,
    UserService,
    ProfileService,
    StorageService,
    ShortcutsService
  ],
  exports: [SettingsService],
})
export class SettingsModule {}
