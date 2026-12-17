import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password.js';

const FAST = { N: 2 ** 10, r: 8, p: 1 };

describe('password hashing', () => {
  it('never stores the password in clear and verifies it', async () => {
    const stored = await hashPassword('aceite-de-oliva-1', FAST);
    expect(stored).not.toContain('aceite-de-oliva-1');
    expect(stored.startsWith('scrypt$1024$8$1$')).toBe(true);
    await expect(verifyPassword('aceite-de-oliva-1', stored)).resolves.toBe(true);
    await expect(verifyPassword('aceite-de-oliva-2', stored)).resolves.toBe(false);
  });

  it('uses a different salt each time', async () => {
    expect(await hashPassword('misma-clave-123', FAST)).not.toBe(await hashPassword('misma-clave-123', FAST));
  });

  it('rejects malformed hashes', async () => {
    await expect(verifyPassword('x', 'plain-text')).resolves.toBe(false);
  });
});
