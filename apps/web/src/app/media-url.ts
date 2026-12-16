import { runtimeConfig } from './runtime-config';

const LOCAL_ASSET_PREFIX = '/assets/';

/**
 * Returns the public URL for a media asset.
 *
 * Setting publicMediaBaseUrl switches the same relative paths to the
 * published R2 media domain without changing page components or content data.
 * When it is empty, the local public/assets copy remains the safe fallback.
 */
export function mediaUrl(assetPath: string): string {
  const normalizedPath = assetPath.trim().replace(/^\/?assets\//u, '').replace(/^\/+/, '');
  const publicBase = runtimeConfig().publicMediaBaseUrl?.trim().replace(/\/+$/u, '');

  if (!normalizedPath || normalizedPath.includes('..')) {
    return LOCAL_ASSET_PREFIX;
  }

  const encodedPath = normalizedPath.split('/').map((segment) => encodeURIComponent(segment)).join('/');
  return publicBase ? `${publicBase}/${encodedPath}` : `${LOCAL_ASSET_PREFIX}${encodedPath}`;
}
