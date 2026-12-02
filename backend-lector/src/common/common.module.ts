import { Module } from '@nestjs/common';
import { StorageController } from './controllers/storage.controller';
import { StorageService } from './services/storage.service';
import { AsyncContextStorage } from './utils/async-local-storage';
import { ReddisManagerService } from './services/reddis-manager.service';

@Module({
  controllers: [StorageController],
  providers: [StorageService, AsyncContextStorage,ReddisManagerService],
  exports: [StorageService,ReddisManagerService],
})
export class CommonModule {}
