import { Injectable, signal } from '@angular/core';

/**
 * Textos de interfaz de cuenta, acceso y compra. Están centralizados para que más adelante
 * puedan llegar desde la API (panel de administración) sin tocar los componentes:
 * bastará con llamar a UiTexts.override() con lo que devuelva el back.
 */
export const DEFAULT_ACCOUNT_TEXTS = {
  header: { signIn: 'Ingresar', account: 'Mi cuenta', accountShort: 'Cuenta' },
  auth: {
    eyebrow: 'Tu cuenta Navasur',
    title: 'Tus caprichos, siempre a mano.',
    intro: 'Ingresa o crea tu cuenta para tramitar pedidos, guardar tus recetas favoritas y tener tus direcciones a mano.',
    checkoutIntro: 'Para tramitar tu pedido necesitas ingresar o registrarte. Tu cesta te espera tal cual la dejaste.',
    favoriteIntro: 'Ingresa o regístrate para guardar tus recetas favoritas en tu cuenta.',
    tabSignIn: 'Ingresar',
    tabRegister: 'Registrarme',
    name: 'Nombre',
    email: 'Correo electrónico',
    password: 'Contraseña',
    passwordHint: 'Mínimo 10 caracteres.',
    submitSignIn: 'Ingresar',
    submitRegister: 'Crear mi cuenta',
    working: 'Un momento…',
    invalidCredentials: 'Email o contraseña incorrectos.',
    tooManyAttempts: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
    invalidData: 'Revisa los datos del formulario.',
    nameRequired: 'Introduce tu nombre.',
    emailInvalid: 'Introduce un email válido.',
    passwordRequired: 'Introduce tu contraseña.',
    passwordTooShort: 'La contraseña debe tener al menos 10 caracteres.',
    unavailable: 'No hemos podido conectar con el servidor. Inténtalo de nuevo en unos segundos.',
    forgotLink: '¿Olvidaste tu contraseña?',
    registeredTitle: 'Revisa tu correo.',
    registeredText: 'Si los datos son correctos, te hemos enviado un correo a {email}. Abre el enlace para confirmar tu cuenta y después ingresa con tu contraseña. Si ya tenías cuenta, el correo te lo recordará.',
    registeredBack: 'Ir a ingresar',
  },
  recovery: {
    title: 'Recupera tu contraseña.',
    intro: 'Escribe el correo de tu cuenta y te enviaremos un enlace para crear una contraseña nueva. Caduca en 30 minutos.',
    submit: 'Enviar enlace',
    sentTitle: 'Revisa tu correo.',
    sentText: 'Si existe una cuenta con {email}, recibirás un enlace en unos minutos. Revisa también la carpeta de spam.',
    back: 'Volver a ingresar',
    resetTitle: 'Crea una contraseña nueva.',
    resetIntro: 'Al guardarla se cerrarán todas tus sesiones abiertas.',
    newPassword: 'Contraseña nueva',
    repeatPassword: 'Repite la contraseña',
    passwordsDiffer: 'Las contraseñas no coinciden.',
    resetSubmit: 'Guardar contraseña',
    resetDone: 'Contraseña cambiada. Ya puedes ingresar con la nueva.',
    signIn: 'Ingresar',
    invalidLink: 'El enlace no es válido o ha caducado. Pide uno nuevo.',
    requestNew: 'Pedir un enlace nuevo',
  },
  verify: {
    title: 'Confirmación de correo',
    working: 'Confirmando tu correo…',
    done: 'Tu correo está confirmado. Ya puedes tramitar pedidos.',
    goAccount: 'Ir a mi cuenta',
    signIn: 'Ingresar',
    invalid: 'El enlace no es válido o ha caducado. Ingresa en tu cuenta y pide otro con «Reenviar correo».',
    pendingTitle: 'Confirma tu correo electrónico',
    pendingText: 'Te enviamos un enlace a {email}. Hasta que lo confirmes no podrás tramitar pedidos.',
    resend: 'Reenviar correo',
    resent: 'Te hemos enviado un enlace nuevo. Revisa también la carpeta de spam.',
    resendFailed: 'No hemos podido reenviar el correo. Inténtalo de nuevo en unos minutos.',
  },
  account: {
    greeting: 'Hola, {name}',
    intro: 'Este es tu espacio Navasur.',
    navLabel: 'Secciones de mi cuenta',
    orders: 'Mis pedidos',
    ordersIntro: 'Consulta el estado y el detalle de tus compras.',
    ordersEmpty: 'Todavía no has hecho ningún pedido.',
    ordersCta: 'Descubrir aceites',
    orderReference: 'Pedido',
    orderDate: 'Fecha',
    orderTotal: 'Total',
    orderStatus: 'Estado',
    orderItems: 'Cajas',
    profile: 'Mis datos',
    profileIntro: 'Tus datos de contacto. El correo electrónico no se puede cambiar.',
    name: 'Nombre',
    phone: 'Teléfono',
    email: 'Correo electrónico',
    save: 'Guardar cambios',
    saved: 'Cambios guardados.',
    saveFailed: 'No hemos podido guardar los cambios. Revisa los datos e inténtalo de nuevo.',
    addresses: 'Direcciones',
    addressesIntro: 'Tu dirección de facturación y tu dirección de envío se guardan por separado.',
    billing: 'Dirección de facturación',
    shipping: 'Dirección de envío',
    saveBilling: 'Guardar facturación',
    saveShipping: 'Guardar envío',
    favorites: 'Mis favoritos',
    favoritesIntro: 'Las recetas y momentos que has guardado.',
    favoritesEmpty: 'Aún no has guardado ninguna receta.',
    favoritesCta: 'Ver recetas',
    favoriteView: 'Ver receta',
    favoriteRemove: 'Quitar',
    signOut: 'Cerrar sesión',
    loading: 'Cargando…',
    loadFailed: 'No hemos podido cargar esta información. Inténtalo de nuevo más tarde.',
  },
  address: {
    fullName: 'Nombre y apellidos',
    billingName: 'Nombre o razón social',
    taxId: 'NIF/CIF (opcional)',
    line1: 'Dirección',
    line2: 'Piso, puerta… (opcional)',
    postalCode: 'Código postal',
    city: 'Localidad',
    province: 'Provincia',
    country: 'País',
    countrySpain: 'España',
    phone: 'Teléfono de contacto (opcional)',
    invalid: 'Revisa la dirección: todos los campos obligatorios y un código postal de 5 dígitos.',
  },
  orderStatus: {
    pending: 'Pendiente de pago',
    processing: 'En proceso',
    paid: 'Pagado',
    failed: 'Pago fallido',
    expired: 'Caducado',
    payment_session_failed: 'Pago no iniciado',
  } as Record<string, string>,
  basket: {
    signInRequired: 'Al tramitar el pedido te pediremos que ingreses o te registres. Tu cesta se conserva.',
  },
  checkout: {
    intro: 'Usaremos las direcciones de tu cuenta. Puedes revisarlas antes de continuar.',
    contact: 'Datos de contacto',
    shipping: 'Dirección de envío',
    differentBilling: 'Dirección de facturación diferente',
    continue: 'Continuar al pago',
    saving: 'Guardando…',
  },
  favorites: {
    save: 'Guardar favorito',
    saved: 'Favorito guardado',
    failed: 'No hemos podido guardar el favorito. Inténtalo de nuevo.',
  },
};

export type AccountTexts = typeof DEFAULT_ACCOUNT_TEXTS;

@Injectable({ providedIn: 'root' })
export class UiTexts {
  readonly account = signal<AccountTexts>(DEFAULT_ACCOUNT_TEXTS);

  /** Punto de entrada para textos que lleguen desde el back en el futuro. */
  override(texts: AccountTexts): void {
    this.account.set(texts);
  }
}

export function fillText(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => values[key] ?? '');
}
