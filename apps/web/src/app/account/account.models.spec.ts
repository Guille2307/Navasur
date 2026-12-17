import { isAddressValid, emptyAddress, safeReturnUrl } from './account.models';

describe('safeReturnUrl', () => {
  it('only accepts internal paths', () => {
    expect(safeReturnUrl('/envio')).toBe('/envio');
    expect(safeReturnUrl('/recetas/tostada?x=1')).toBe('/recetas/tostada?x=1');
    expect(safeReturnUrl('https://evil.example')).toBe('/cuenta');
    expect(safeReturnUrl('//evil.example')).toBe('/cuenta');
    expect(safeReturnUrl('/\\evil.example')).toBe('/cuenta');
    expect(safeReturnUrl('/ingresar?volver=/cuenta')).toBe('/cuenta');
    expect(safeReturnUrl('/restablecer-contrasena#token=abc')).toBe('/cuenta');
    expect(safeReturnUrl('/recetas#token=abc')).toBe('/recetas');
    expect(safeReturnUrl(null)).toBe('/cuenta');
  });
});

describe('isAddressValid', () => {
  it('requires the mandatory fields and a 5-digit postal code', () => {
    const address = { ...emptyAddress(), fullName: 'Ana', line1: 'Calle Olivo 1', city: 'Jaén', province: 'Jaén', postalCode: '2300' };
    expect(isAddressValid(address)).toBe(false);
    expect(isAddressValid({ ...address, postalCode: '23001' })).toBe(true);
  });
});
