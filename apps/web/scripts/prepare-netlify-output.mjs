import { access, copyFile } from 'node:fs/promises';
import { join } from 'node:path';

const browserDirectory = join(process.cwd(), 'dist', 'navasur-web', 'browser');
const csrIndex = join(browserDirectory, 'index.csr.html');
const staticIndex = join(browserDirectory, 'index.html');

try {
  await access(csrIndex);
  await copyFile(csrIndex, staticIndex);
} catch {
  await access(staticIndex);
}
