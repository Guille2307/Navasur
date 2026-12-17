/**
 * Lee el token de un enlace de correo (/ruta#token=…). Va en el fragmento para que no
 * llegue al servidor, a los logs ni a la cabecera Referer.
 */
export function readLinkToken(fragment: string | null | undefined): string | null {
  const token = new URLSearchParams(fragment ?? '').get('token');
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}
