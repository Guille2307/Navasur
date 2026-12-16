export const STORAGE_ALLOWED_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const;

export type StorageContentType = (typeof STORAGE_ALLOWED_CONTENT_TYPES)[number];

export const MAX_STORAGE_UPLOAD_BYTES = 10 * 1024 * 1024;
export const STORAGE_URL_EXPIRATION_SECONDS = 300;

export const STORAGE_KEY_PATTERN = /^media\/[a-zA-Z0-9][a-zA-Z0-9/_-]{0,199}\.(?:jpe?g|png|webp|avif)$/i;

export const STORAGE_EXTENSION_BY_CONTENT_TYPE: Record<StorageContentType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};
