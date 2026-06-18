// =============================================
// Sistema de Pedidos — TypeScript Types
// =============================================

export type Role = 'admin' | 'facturador' | 'repartidor' | 'usuario';
export type OrderStatus = 'pendiente' | 'preparando' | 'en reparto' | 'completado' | 'cancelado';
export type TipoMedida = 'kg' | 'unidad' | 'kg_caja';
export type Presentacion = 'kg' | 'unidad' | 'caja';

export interface User {
  id: number;
  username: string;
  role: Role;
  activo: boolean;
  nombre?: string;
  identificacion?: string;
  telefono?: string;
  direccion_facturacion?: string;
  direccion_entrega?: string;
  created_at: string;
}

export interface Product {
  id: number;
  descripcion: string;
  precio_venta: number;
  precio_costo: number;
  imagen_url?: string;
  activo: boolean;
  stock: number;
  stock_minimo: number;
  stock_unidades: number;
  stock_kg: number;
  tipo_medida: TipoMedida;
  unidades_por_caja?: number;
  kgs_por_caja?: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  cantidad: number;
  precio_unitario: number;
  costo_unitario: number;
  presentacion: Presentacion;
  // Joined
  descripcion?: string;
  subtotal?: number;
}

export interface Order {
  id: number;
  user_id: number;
  repartidor_id?: number;
  status: OrderStatus;
  total_pedido: number;
  nota_cierre?: string;
  fecha: string;
  // Joined
  username?: string;
  repartidor?: string;
  items?: OrderItem[];
}

// ─── Cart ───────────────────────────────────────────────────────────────────
export interface CartItem {
  product_id: number;
  descripcion: string;
  precio_venta: number;
  tipo_medida: TipoMedida;
  unidades_por_caja?: number;
  kgs_por_caja?: number;
  cantidad_kg: number;
  cantidad_unidades: number;
  cantidad_cajas: number;
}

export type Cart = Record<number, CartItem>;

// ─── Auth ───────────────────────────────────────────────────────────────────
export interface SessionPayload {
  id: number;
  username: string;
  role: Role;
  activo: boolean;
}

// ─── Dashboard ──────────────────────────────────────────────────────────────
export interface FinancialSummary {
  ventas_totales: number;
  costo_total: number;
  ganancias: number;
}

export interface DailyFinancial {
  fecha: string;
  ventas: number;
  costos: number;
  ganancias: number;
}

// ─── API responses ──────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}
