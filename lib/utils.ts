import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { OrderStatus } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CR', {
    style: 'currency',
    currency: 'CRC',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('es-CR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pendiente: 'Pendiente',
  preparando: 'Preparando',
  'en reparto': 'En Reparto',
  completado: 'Completado',
  cancelado: 'Cancelado',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pendiente: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  preparando: 'bg-blue-100 text-blue-800 border-blue-200',
  'en reparto': 'bg-purple-100 text-purple-800 border-purple-200',
  completado: 'bg-green-100 text-green-800 border-green-200',
  cancelado: 'bg-red-100 text-red-800 border-red-200',
};

export const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pendiente: ['preparando'],
  preparando: ['en reparto'],
  'en reparto': ['completado'],
  completado: [],
  cancelado: [],
};

export const NOTA_CIERRE_OPTIONS = ['Contado', 'Pendiente pago'] as const;

export function getNextStatus(current: OrderStatus): OrderStatus | null {
  const next = VALID_TRANSITIONS[current];
  return next.length > 0 ? next[0] : null;
}
