/**
 * Comprueba en el navegador que «Confirmar contraseña» coincide con la contraseña.
 * La confirmación no se envía a la API: la API sigue validando la contraseña por su cuenta.
 * Devuelve el mensaje de error o una cadena vacía si todo está bien.
 */
export function passwordConfirmError(
  password: string,
  confirm: string,
  texts: { passwordConfirmRequired: string; passwordsDiffer: string },
): string {
  if (!confirm) return texts.passwordConfirmRequired;
  return confirm === password ? '' : texts.passwordsDiffer;
}
