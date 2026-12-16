import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';
import {
  MAX_STORAGE_UPLOAD_BYTES,
  STORAGE_ALLOWED_CONTENT_TYPES,
  STORAGE_EXTENSION_BY_CONTENT_TYPE,
  STORAGE_KEY_PATTERN,
  STORAGE_URL_EXPIRATION_SECONDS,
  type StorageContentType,
} from './storage.constants.js';

export interface StorageUploadUrl {
  key: string;
  uploadUrl: string;
  contentType: StorageContentType;
  expiresIn: number;
}

export interface StorageDownloadUrl {
  key: string;
  downloadUrl: string;
  expiresIn: number;
}

@Injectable()
export class StorageService {
  private readonly client: S3Client | null;
  private readonly bucket: string;

  constructor(private readonly config: ConfigService) {
    const endpoint = this.config.get<string>('R2_ENDPOINT', '');
    const accessKeyId = this.config.get<string>('R2_ACCESS_KEY_ID', '');
    const secretAccessKey = this.config.get<string>('R2_SECRET_ACCESS_KEY', '');
    this.bucket = this.config.get<string>('R2_BUCKET', '');

    this.client = endpoint && accessKeyId && secretAccessKey && this.bucket
      ? new S3Client({
        endpoint,
        region: this.config.get<string>('R2_REGION', 'auto'),
        forcePathStyle: false,
        credentials: { accessKeyId, secretAccessKey },
      })
      : null;
  }

  async createUploadUrl(contentType: StorageContentType, contentLength: number): Promise<StorageUploadUrl> {
    this.ensureConfigured();
    this.ensureUploadMetadata(contentType, contentLength);

    const extension = STORAGE_EXTENSION_BY_CONTENT_TYPE[contentType];
    const key = `media/${randomUUID()}.${extension}`;
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: contentLength,
    });
    const uploadUrl = await getSignedUrl(this.client!, command, { expiresIn: STORAGE_URL_EXPIRATION_SECONDS });

    return { key, uploadUrl, contentType, expiresIn: STORAGE_URL_EXPIRATION_SECONDS };
  }

  async createDownloadUrl(key: string): Promise<StorageDownloadUrl> {
    this.ensureConfigured();
    this.ensureObjectKey(key);

    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    const downloadUrl = await getSignedUrl(this.client!, command, { expiresIn: STORAGE_URL_EXPIRATION_SECONDS });

    return { key, downloadUrl, expiresIn: STORAGE_URL_EXPIRATION_SECONDS };
  }

  async deleteObject(key: string): Promise<void> {
    this.ensureConfigured();
    this.ensureObjectKey(key);

    await this.client!.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }

  private ensureConfigured(): void {
    if (!this.client || !this.bucket) {
      throw new ServiceUnavailableException('Object storage is not configured.');
    }
  }

  private ensureUploadMetadata(contentType: string, contentLength: number): asserts contentType is StorageContentType {
    if (!STORAGE_ALLOWED_CONTENT_TYPES.includes(contentType as StorageContentType)) {
      throw new BadRequestException('Only JPEG, PNG, WebP and AVIF images are allowed.');
    }
    if (!Number.isInteger(contentLength) || contentLength < 1 || contentLength > MAX_STORAGE_UPLOAD_BYTES) {
      throw new BadRequestException(`Images must be between 1 byte and ${MAX_STORAGE_UPLOAD_BYTES} bytes.`);
    }
  }

  private ensureObjectKey(key: string): void {
    if (!STORAGE_KEY_PATTERN.test(key)) throw new BadRequestException('Storage object key is invalid.');
  }
}
