import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ApiClient } from '../api-client';
import { AccountUser } from './account.models';
import { AuthStore } from './auth.store';

const unverified: AccountUser = { id: 'u1', email: 'ana@example.com', name: 'Ana', phone: '', role: 'user', emailVerified: false };

function storeWith(me: { user: AccountUser | null; emailVerificationRequired?: boolean }): AuthStore {
  TestBed.configureTestingModule({ providers: [{ provide: ApiClient, useValue: { me: () => of(me) } }] });
  return TestBed.inject(AuthStore);
}

describe('AuthStore email verification for checkout', () => {
  it('blocks checkout for unverified accounts when the API requires verification', async () => {
    const auth = storeWith({ user: unverified, emailVerificationRequired: true });
    await auth.ensureLoaded();
    expect(auth.emailVerificationRequired()).toBe(true);
    expect(auth.checkoutBlockedByEmail()).toBe(true);
  });

  it('keeps requiring verification when an older API does not send the flag', async () => {
    const auth = storeWith({ user: unverified });
    await auth.ensureLoaded();
    expect(auth.checkoutBlockedByEmail()).toBe(true);
  });

  it('lets unverified accounts reach checkout while the temporary patch is on', async () => {
    const auth = storeWith({ user: unverified, emailVerificationRequired: false });
    await auth.ensureLoaded();
    expect(auth.emailVerificationRequired()).toBe(false);
    expect(auth.checkoutBlockedByEmail()).toBe(false);
  });

  it('never blocks verified accounts', async () => {
    const auth = storeWith({ user: { ...unverified, emailVerified: true }, emailVerificationRequired: true });
    await auth.ensureLoaded();
    expect(auth.checkoutBlockedByEmail()).toBe(false);
  });
});
