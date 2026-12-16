import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputPath = join(scriptDirectory, '..', 'public', 'runtime-config.js');
const apiBaseUrl = (process.env.NAVASUR_API_BASE_URL ?? '/api').trim();
const publicMediaBaseUrl = (process.env.NAVASUR_PUBLIC_MEDIA_BASE_URL ?? '').trim().replace(/\/+$/u, '');
const mediaBackgrounds = {
  '--navasur-media-bodegones-9': 'BODEGONES 3 ACEITES-aceite Navasur-9.jpg',
  '--navasur-media-hero': 'hero_navasur.jpg',
};

if (!apiBaseUrl || (!apiBaseUrl.startsWith('/') && !/^https:\/\//u.test(apiBaseUrl))) {
  throw new Error('NAVASUR_API_BASE_URL debe ser una ruta relativa o una URL HTTPS.');
}

if (publicMediaBaseUrl && !/^https:\/\//u.test(publicMediaBaseUrl)) {
  throw new Error('NAVASUR_PUBLIC_MEDIA_BASE_URL debe ser una URL HTTPS o estar vacío.');
}

const config = { apiBaseUrl, publicMediaBaseUrl };
const runtimeScript = `window.__NAVASUR_CONFIG__ = ${JSON.stringify(config)};
if (window.__NAVASUR_CONFIG__.publicMediaBaseUrl) {
  const mediaBaseUrl = window.__NAVASUR_CONFIG__.publicMediaBaseUrl.replace(/\\/+$/u, '');
  const mediaBackgrounds = ${JSON.stringify(mediaBackgrounds)};
  const rootStyle = document.documentElement.style;

  for (const [property, assetPath] of Object.entries(mediaBackgrounds)) {
    const encodedPath = assetPath.split('/').map((segment) => encodeURIComponent(segment)).join('/');
    rootStyle.setProperty(property, 'url("' + mediaBaseUrl + '/' + encodedPath + '")');
  }
}
`;

await writeFile(outputPath, runtimeScript, 'utf8');
