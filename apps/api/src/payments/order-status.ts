/**
 * Estados de un pedido y transiciones permitidas. Solo la API cambia el estado, y solo a partir
 * de eventos de Stripe verificados (webhook firmado) o de una cancelación que Stripe confirma.
 */
export const ORDER_STATUSES = ['pending', 'processing', 'paid', 'failed', 'cancelled', 'expired', 'payment_session_failed'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Estado de destino según el evento de Stripe, o null si el evento no cambia el pedido. */
export function statusForCheckoutEvent(eventType: string, paymentStatus: string | null | undefined): OrderStatus | null {
  switch (eventType) {
    case 'checkout.session.completed': return paymentStatus === 'paid' || paymentStatus === 'no_payment_required' ? 'paid' : 'processing';
    case 'checkout.session.async_payment_succeeded': return 'paid';
    case 'checkout.session.async_payment_failed': return 'failed';
    case 'checkout.session.expired': return 'cancelled';
    default: return null;
  }
}

/** Estados desde los que se puede llegar a cada destino. Un pedido pagado no retrocede nunca. */
export const ALLOWED_FROM: Record<OrderStatus, OrderStatus[]> = {
  paid: ['pending', 'processing', 'failed', 'cancelled', 'expired', 'payment_session_failed'],
  processing: ['pending'],
  failed: ['pending', 'processing'],
  cancelled: ['pending', 'payment_session_failed'],
  expired: [],
  pending: [],
  payment_session_failed: ['pending'],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_FROM[to].includes(from);
}

export function orderReference(orderId: string): string {
  return `NS-${orderId.slice(0, 8).toUpperCase()}`;
}
