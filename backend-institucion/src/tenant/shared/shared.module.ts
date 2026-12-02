import { StorageService } from '@/common/services/storage.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { EditionEntity } from '../book/entities/edition.entity';
import { FileEntity } from '../book/entities/file.entity';
import { SettingsEntity } from '../settings/entities/settings.entity';
import { ReaderController } from './controllers/reader.controller';
import { BookEntity } from './entities/book.entity';
import { ReaderBookGuard } from './guards/reader.guard';
import { EncryptService } from './services/encrypt.service';
import { ReaderService } from './services/reader.service';
import { StudentEntity } from '../student/entities/student.entity';
import { JwtService } from '@nestjs/jwt';
import { PublicController } from './controllers/public.controller';
import { PublicService } from './services/public.service';

@Module({
  imports: [
    SequelizeModule.forFeature(
      [SettingsEntity, FileEntity, EditionEntity, BookEntity, StudentEntity],
      ConnectionEnum.TENANT_CONNECTION,
    ),
  ],
  controllers: [ReaderController, PublicController],
  providers: [
    ReaderBookGuard,
    EncryptService,
    StorageService,
    ReaderService,
    PublicService,
    JwtService,
  ],
  exports: [EncryptService],
})
export class SharedModule {}
