import { Module } from '@nestjs/common';
import { StorageController } from './storage.controller.js';
import { StorageAdminGuard } from './storage-admin.guard.js';
import { StorageService } from './storage.service.js';

@Module({
  controllers: [StorageController],
  providers: [StorageAdminGuard, StorageService],
  exports: [StorageService],
})
export class StorageModule {}
