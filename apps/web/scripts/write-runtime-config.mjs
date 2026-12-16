import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputPath = join(scriptDirectory, '..', 'public', 'runtime-config.js');
const apiBaseUrl = (process.env.NAVASUR_API_BASE_URL ?? '/api').trim();
const publicMediaBaseUrl = (process.env.NAVASUR_PUBLIC_MEDIA_BASE_URL ?? '').trim().replace(/\/+$/u, '');

if (!apiBaseUrl || (!apiBaseUrl.startsWith('/') && !/^https:\/\//u.test(apiBaseUrl))) {
  throw new Error('NAVASUR_API_BASE_URL debe ser una ruta relativa o una URL HTTPS.');
}

if (publicMediaBaseUrl && !/^https:\/\//u.test(publicMediaBaseUrl)) {
  throw new Error('NAVASUR_PUBLIC_MEDIA_BASE_URL debe ser una URL HTTPS o estar vacío.');
}

await writeFile(
  outputPath,
  `window.__NAVASUR_CONFIG__ = ${JSON.stringify({ apiBaseUrl, publicMediaBaseUrl })};\n`,
  'utf8',
);
