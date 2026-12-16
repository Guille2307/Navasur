import { IsString, Matches } from 'class-validator';
import { STORAGE_KEY_PATTERN } from '../storage.constants.js';

export class StorageObjectKeyDto {
  @IsString()
  @Matches(STORAGE_KEY_PATTERN)
  key!: string;
}
