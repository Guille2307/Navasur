import { Body, Controller, Delete, Post, UseGuards } from '@nestjs/common';
import { CreateStorageUploadUrlDto } from './dto/create-storage-upload-url.dto.js';
import { StorageObjectKeyDto } from './dto/storage-object-key.dto.js';
import { StorageAdminGuard } from './storage-admin.guard.js';
import { StorageService } from './storage.service.js';

@Controller('storage')
@UseGuards(StorageAdminGuard)
export class StorageController {
  constructor(private readonly storage: StorageService) {}

  @Post('upload-url')
  createUploadUrl(@Body() dto: CreateStorageUploadUrlDto) {
    return this.storage.createUploadUrl(dto.contentType, dto.contentLength);
  }

  @Post('download-url')
  createDownloadUrl(@Body() dto: StorageObjectKeyDto) {
    return this.storage.createDownloadUrl(dto.key);
  }

  @Delete('object')
  async deleteObject(@Body() dto: StorageObjectKeyDto) {
    await this.storage.deleteObject(dto.key);
    return { deleted: true, key: dto.key };
  }
}
