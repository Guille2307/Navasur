import { IsIn, IsInt, Max, Min } from 'class-validator';
import { MAX_STORAGE_UPLOAD_BYTES, STORAGE_ALLOWED_CONTENT_TYPES, type StorageContentType } from '../storage.constants.js';

export class CreateStorageUploadUrlDto {
  @IsIn(STORAGE_ALLOWED_CONTENT_TYPES)
  contentType!: StorageContentType;

  @IsInt()
  @Min(1)
  @Max(MAX_STORAGE_UPLOAD_BYTES)
  contentLength!: number;
}
