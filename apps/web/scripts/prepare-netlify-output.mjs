import { access, copyFile, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const browserDirectory = join(process.cwd(), 'dist', 'navasur-web', 'browser');
const csrIndex = join(browserDirectory, 'index.csr.html');
const staticIndex = join(browserDirectory, 'index.html');
const redirectsFile = join(browserDirectory, '_redirects');

try {
  await access(csrIndex);
  await copyFile(csrIndex, staticIndex);
} catch {
  await access(staticIndex);
}

// La web llama a /api en su mismo dominio y Netlify lo reenvía a Railway. Así la cookie de
// sesión (httpOnly, SameSite=Lax) es de primera parte y no depende de cookies de terceros.
const proxyTarget = (process.env.NAVASUR_API_PROXY_TARGET ?? '').trim().replace(/\/+$/u, '');
if (proxyTarget) {
  if (!/^https:\/\/[a-z0-9.-]+$/iu.test(proxyTarget)) {
    throw new Error('NAVASUR_API_PROXY_TARGET debe ser un origen HTTPS sin ruta.');
  }
  const existing = await readFile(redirectsFile, 'utf8').catch(() => '');
  const proxyRule = `/api/*  ${proxyTarget}/api/:splat  200!`;
  await writeFile(redirectsFile, `${proxyRule}\n${existing.replace(/^\/api\/\*.*\n?/gmu, '')}`, 'utf8');
}
