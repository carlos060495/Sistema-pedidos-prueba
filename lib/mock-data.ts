/**
 * Datos de ejemplo usados cuando MOCK_DATA=true (sin conexión a Supabase).
 * Solo para previsualizar la UI en desarrollo — no usar en producción.
 */
import type { User, Product, Order, OrderItem, FinancialSummary, DailyFinancial, Role, OrderStatus } from '@/types';

export const MOCK_ENABLED = process.env.MOCK_DATA === 'true';

export const mockUsers: User[] = [
  { id: 1, username: 'admin', role: 'admin', activo: true, nombre: 'Administrador', created_at: '2026-05-01T08:00:00Z' },
  { id: 2, username: 'facturador1', role: 'facturador', activo: true, nombre: 'Ana Solano', created_at: '2026-05-02T08:00:00Z' },
  { id: 3, username: 'repartidor1', role: 'repartidor', activo: true, nombre: 'Carlos Mora', telefono: '+506 8888-1234', created_at: '2026-05-03T08:00:00Z' },
  { id: 4, username: 'usuario1', role: 'usuario', activo: true, nombre: 'María Jiménez', identificacion: '1-1111-1111', telefono: '+506 8888-5678', direccion_facturacion: 'San José, Costa Rica', direccion_entrega: 'Heredia, Costa Rica', created_at: '2026-05-04T08:00:00Z' },
  { id: 5, username: 'usuario2', role: 'usuario', activo: true, nombre: 'Luis Vargas', telefono: '+506 8888-9012', created_at: '2026-05-05T08:00:00Z' },
];

export const mockProducts: Product[] = [
  { id: 1, descripcion: 'Pollo entero', precio_venta: 2500, precio_costo: 1800, activo: true, stock: 0, stock_minimo: 10, stock_unidades: 0, stock_kg: 45, tipo_medida: 'kg', created_at: '2026-04-01T00:00:00Z' },
  { id: 2, descripcion: 'Refresco Cola 2L (caja de 12)', precio_venta: 1200, precio_costo: 800, activo: true, stock: 3, stock_minimo: 5, stock_unidades: 4, stock_kg: 0, tipo_medida: 'unidad', unidades_por_caja: 12, created_at: '2026-04-02T00:00:00Z' },
  { id: 3, descripcion: 'Arroz 1kg (bolsa)', precio_venta: 900, precio_costo: 650, activo: true, stock: 0, stock_minimo: 8, stock_unidades: 0, stock_kg: 0, tipo_medida: 'unidad', unidades_por_caja: 20, created_at: '2026-04-03T00:00:00Z' },
  { id: 4, descripcion: 'Queso fresco', precio_venta: 3200, precio_costo: 2400, activo: true, stock: 0, stock_minimo: 5, stock_unidades: 0, stock_kg: 0, tipo_medida: 'kg', created_at: '2026-04-04T00:00:00Z' },
  { id: 5, descripcion: 'Aceite vegetal 1L (caja de 12)', precio_venta: 1500, precio_costo: 1100, activo: true, stock: 25, stock_minimo: 5, stock_unidades: 0, stock_kg: 0, tipo_medida: 'unidad', unidades_por_caja: 12, created_at: '2026-04-05T00:00:00Z' },
  { id: 6, descripcion: 'Frijoles negros 1kg', precio_venta: 950, precio_costo: 700, activo: false, stock: 0, stock_minimo: 5, stock_unidades: 0, stock_kg: 0, tipo_medida: 'unidad', unidades_por_caja: 20, created_at: '2026-04-06T00:00:00Z' },
];

interface MockOrder extends Order {
  items: (OrderItem & { descripcion: string })[];
}

export const mockOrders: MockOrder[] = [
  {
    id: 101, user_id: 4, username: 'usuario1', status: 'pendiente', total_pedido: 6200,
    fecha: '2026-06-16T10:00:00Z',
    items: [
      { id: 1, order_id: 101, product_id: 1, cantidad: 2, precio_unitario: 2500, costo_unitario: 1800, presentacion: 'kg', descripcion: 'Pollo entero' },
      { id: 2, order_id: 101, product_id: 5, cantidad: 1, precio_unitario: 1200, costo_unitario: 1100, presentacion: 'unidad', descripcion: 'Aceite vegetal 1L (caja de 12)' },
    ],
  },
  {
    id: 102, user_id: 5, username: 'usuario2', status: 'preparando', total_pedido: 3200,
    fecha: '2026-06-16T12:30:00Z',
    items: [
      { id: 3, order_id: 102, product_id: 4, cantidad: 1, precio_unitario: 3200, costo_unitario: 2400, presentacion: 'kg', descripcion: 'Queso fresco' },
    ],
  },
  {
    id: 103, user_id: 4, username: 'usuario1', status: 'en reparto', repartidor_id: 3, repartidor: 'repartidor1', total_pedido: 2400,
    fecha: '2026-06-15T09:15:00Z',
    items: [
      { id: 4, order_id: 103, product_id: 2, cantidad: 2, precio_unitario: 1200, costo_unitario: 800, presentacion: 'unidad', descripcion: 'Refresco Cola 2L (caja de 12)' },
    ],
  },
  {
    id: 104, user_id: 5, username: 'usuario2', status: 'completado', repartidor_id: 3, repartidor: 'repartidor1', total_pedido: 4500,
    fecha: '2026-06-14T16:45:00Z', nota_cierre: 'Entregado sin novedad.',
    items: [
      { id: 5, order_id: 104, product_id: 1, cantidad: 1, precio_unitario: 2500, costo_unitario: 1800, presentacion: 'kg', descripcion: 'Pollo entero' },
      { id: 6, order_id: 104, product_id: 5, cantidad: 1, precio_unitario: 1500, costo_unitario: 1100, presentacion: 'unidad', descripcion: 'Aceite vegetal 1L (caja de 12)' },
      { id: 7, order_id: 104, product_id: 3, cantidad: 1, precio_unitario: 500, costo_unitario: 350, presentacion: 'unidad', descripcion: 'Arroz 1kg (bolsa)' },
    ],
  },
];

export function mockGetUsersByRole(role: Role): User[] {
  return mockUsers.filter((u) => u.role === role && u.activo);
}

export function mockGetOrders(opts: { status?: OrderStatus; userId?: number; repartidorId?: number } = {}): MockOrder[] {
  return mockOrders
    .filter((o) => !opts.status || o.status === opts.status)
    .filter((o) => !opts.userId || o.user_id === opts.userId)
    .filter((o) => !opts.repartidorId || o.repartidor_id === opts.repartidorId)
    .sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
}

export function mockGetFinancialSummary(): FinancialSummary {
  let ventas = 0, costos = 0;
  for (const order of mockOrders.filter((o) => o.status === 'completado')) {
    for (const item of order.items) {
      ventas += item.cantidad * item.precio_unitario;
      costos += item.cantidad * item.costo_unitario;
    }
  }
  return { ventas_totales: ventas, costo_total: costos, ganancias: ventas - costos };
}

export function mockGetDailyFinancials(): DailyFinancial[] {
  const byDay = new Map<string, DailyFinancial>();
  for (const order of mockOrders.filter((o) => o.status === 'completado')) {
    const day = order.fecha.split('T')[0];
    if (!byDay.has(day)) byDay.set(day, { fecha: day, ventas: 0, costos: 0, ganancias: 0 });
    const d = byDay.get(day)!;
    for (const item of order.items) {
      d.ventas += item.cantidad * item.precio_unitario;
      d.costos += item.cantidad * item.costo_unitario;
    }
    d.ganancias = d.ventas - d.costos;
  }
  return Array.from(byDay.values());
}
