import { describe, expect, it } from 'vitest';
import { readLinkToken } from './link-token';

describe('readLinkToken', () => {
  const token = 'a'.repeat(40) + '_-9';

  it('reads a well-formed token from the URL fragment', () => {
    expect(readLinkToken(`token=${token}`)).toBe(token);
  });

  it('ignores missing or malformed tokens', () => {
    expect(readLinkToken(null)).toBeNull();
    expect(readLinkToken('')).toBeNull();
    expect(readLinkToken('token=corto')).toBeNull();
    expect(readLinkToken(`token=${token}<script>`)).toBeNull();
  });
});
