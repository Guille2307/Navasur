export type Role = 'user' | 'superuser';
export type AddressKind = 'billing' | 'shipping';

export interface AccountUser { id: string; email: string; name: string; phone: string; role: Role; emailVerified: boolean; }

export interface Address {
  id?: string; kind?: AddressKind; isDefault?: boolean;
  fullName: string; taxId: string; line1: string; line2: string; postalCode: string; city: string; province: string; country: string; phone: string;
}

export interface AccountOrder { id: string; reference: string; status: string; currency: string; totalCents: number; itemCount: number; createdAt: string; }

export function emptyAddress(): Address {
  return { fullName: '', taxId: '', line1: '', line2: '', postalCode: '', city: '', province: '', country: 'ES', phone: '' };
}

/** Misma validación básica que la API, para avisar antes de enviar. */
export function isAddressValid(address: Address): boolean {
  return Boolean(address.fullName.trim() && address.line1.trim() && address.city.trim() && address.province.trim() && /^\d{5}$/.test(address.postalCode.trim()));
}

export function addressPayload(address: Address): Omit<Address, 'id' | 'kind' | 'isDefault'> {
  const { fullName, taxId, line1, line2, postalCode, city, province, phone } = address;
  return { fullName, taxId, line1, line2, postalCode, city, province, country: 'ES', phone };
}

/** Solo rutas internas para volver tras ingresar (evita redirecciones abiertas). */
export function safeReturnUrl(value: string | null | undefined, fallback = '/cuenta'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  if (/^\/(ingresar|verificar-email|restablecer-contrasena)/.test(value)) return fallback;
  return value.split('#')[0];
}
