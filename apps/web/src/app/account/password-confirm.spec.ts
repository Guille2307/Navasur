import { describe, expect, it } from 'vitest';
import { DEFAULT_ACCOUNT_TEXTS } from '../ui-texts';
import { passwordConfirmError } from './password-confirm';

describe('passwordConfirmError', () => {
  const t = DEFAULT_ACCOUNT_TEXTS.auth;

  it('accepts a matching confirmation', () => {
    expect(passwordConfirmError('aceite-de-oliva', 'aceite-de-oliva', t)).toBe('');
  });

  it('asks for the confirmation when it is empty', () => {
    expect(passwordConfirmError('aceite-de-oliva', '', t)).toBe(t.passwordConfirmRequired);
  });

  it('reports a clear Spanish message when they differ', () => {
    expect(passwordConfirmError('aceite-de-oliva', 'aceite-de-olivo', t)).toBe(t.passwordsDiffer);
    expect(t.passwordsDiffer).toContain('no coinciden');
  });
});
