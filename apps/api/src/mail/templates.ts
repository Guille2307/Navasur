import { MailMessage } from './mailer.js';

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function layout(title: string, paragraphs: string[], action?: { label: string; url: string }): string {
  const body = paragraphs.map((p) => `<p style="margin:0 0 16px">${escapeHtml(p)}</p>`).join('');
  const button = action
    ? `<p style="margin:24px 0"><a href="${escapeHtml(action.url)}" style="background:#e1e600;color:#142b19;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600">${escapeHtml(action.label)}</a></p>`
    : '';
  return `<!doctype html><html lang="es"><body style="font-family:Arial,sans-serif;color:#142b19;background:#f7f5ef;padding:24px">
<div style="max-width:560px;margin:0 auto;background:#fff;padding:32px;border-radius:12px">
<h1 style="font-size:22px;margin:0 0 16px">${escapeHtml(title)}</h1>${body}${button}
<p style="margin:24px 0 0;font-size:13px;color:#5b6152">Navasur · Aceite de oliva virgen extra</p></div></body></html>`;
}

export function verificationEmail(to: string, name: string, url: string, hours: number): MailMessage {
  const lines = [`Hola, ${name}:`, 'Gracias por crear tu cuenta Navasur. Confirma tu correo electrónico para poder tramitar pedidos.', `El enlace caduca en ${hours} horas y solo se puede usar una vez. Si no has sido tú, ignora este mensaje.`];
  return {
    to, subject: 'Confirma tu correo en Navasur',
    text: `${lines.join('\n\n')}\n\nConfirmar correo: ${url}`,
    html: layout('Confirma tu correo', lines, { label: 'Confirmar correo', url }),
  };
}

export function passwordResetEmail(to: string, url: string, minutes: number): MailMessage {
  const lines = ['Hemos recibido una petición para cambiar la contraseña de tu cuenta Navasur.', `El enlace caduca en ${minutes} minutos y solo se puede usar una vez. Al cambiarla se cerrarán tus sesiones abiertas.`, 'Si no lo has pedido tú, ignora este mensaje: tu contraseña no cambiará.'];
  return {
    to, subject: 'Cambia tu contraseña de Navasur',
    text: `${lines.join('\n\n')}\n\nCambiar contraseña: ${url}`,
    html: layout('Cambia tu contraseña', lines, { label: 'Cambiar contraseña', url }),
  };
}

/** Se envía cuando alguien intenta registrarse con un email que ya tiene cuenta. */
export function existingAccountEmail(to: string, url: string): MailMessage {
  const lines = ['Alguien ha intentado crear una cuenta Navasur con este correo, pero ya tienes una.', 'Si fuiste tú, ingresa con tu contraseña o, si no la recuerdas, pide una nueva desde la página de acceso.', 'Si no has sido tú, puedes ignorar este mensaje.'];
  return {
    to, subject: 'Ya tienes una cuenta en Navasur',
    text: `${lines.join('\n\n')}\n\nIr a ingresar: ${url}`,
    html: layout('Ya tienes una cuenta', lines, { label: 'Ir a ingresar', url }),
  };
}
