/**
 * Raw Supabase queries — all DB operations live here.
 * Uses the service-role client (server-only).
 */
import { createServiceClient } from './supabase/server';
import bcrypt from 'bcryptjs';
import type {
  User, Product, Order, OrderItem,
  Cart, FinancialSummary, DailyFinancial, Role, OrderStatus,
} from '@/types';
import {
  MOCK_ENABLED, mockUsers, mockProducts, mockOrders,
  mockGetUsersByRole, mockGetOrders, mockGetFinancialSummary, mockGetDailyFinancials,
} from './mock-data';

// ─── HELPERS ────────────────────────────────────────────────────────────────
function db() {
  return createServiceClient();
}

// ─── AUTH ────────────────────────────────────────────────────────────────────
export async function findUserByUsername(username: string): Promise<User | null> {
  if (MOCK_ENABLED) return mockUsers.find((u) => u.username === username) ?? null;
  const { data } = await db()
    .from('users')
    .select('*')
    .eq('username', username)
    .single();
  return data ?? null;
}

export async function validatePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function logLoginAttempt(username: string): Promise<void> {
  if (MOCK_ENABLED) return;
  await db().from('login_attempts').insert({ username });
}

export async function countRecentAttempts(username: string, windowMs = 15 * 60_000): Promise<number> {
  if (MOCK_ENABLED) return 0;
  const since = new Date(Date.now() - windowMs).toISOString();
  const { count } = await db()
    .from('login_attempts')
    .select('*', { count: 'exact', head: true })
    .eq('username', username)
    .gte('attempted_at', since);
  return count ?? 0;
}

export async function ensureAdminExists(): Promise<void> {
  if (MOCK_ENABLED) return;
  const adminUsername = process.env.ADMIN_USERNAME ?? 'admin';
  const { data } = await db().from('users').select('id').eq('username', adminUsername).single();
  if (!data) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD ?? 'admin123', 12);
    await db().from('users').insert({
      username: adminUsername,
      password: hash,
      role: 'admin',
      activo: true,
    });
  }
}

// ─── USERS ───────────────────────────────────────────────────────────────────
export async function getAllUsers(): Promise<User[]> {
  if (MOCK_ENABLED) return mockUsers;
  const { data } = await db()
    .from('users')
    .select('id,username,role,activo,nombre,identificacion,telefono,direccion_facturacion,direccion_entrega,created_at')
    .order('created_at', { ascending: false });
  return data ?? [];
}

export async function getUserById(id: number): Promise<User | null> {
  if (MOCK_ENABLED) return mockUsers.find((u) => u.id === id) ?? null;
  const { data } = await db().from('users').select('*').eq('id', id).single();
  return data ?? null;
}

export async function createUser(
  username: string, password: string, role: Role
): Promise<{ ok: boolean; message: string }> {
  const existing = await findUserByUsername(username);
  if (existing) return { ok: false, message: 'El usuario ya existe.' };
  if (MOCK_ENABLED) {
    const id = Math.max(...mockUsers.map((u) => u.id)) + 1;
    mockUsers.push({ id, username, role, activo: true, created_at: new Date().toISOString() });
    return { ok: true, message: 'Usuario creado (modo demo).' };
  }
  const hash = await bcrypt.hash(password, 12);
  const { error } = await db().from('users').insert({ username, password: hash, role, activo: true });
  if (error) return { ok: false, message: 'Error al crear el usuario.' };
  return { ok: true, message: 'Usuario creado.' };
}

export async function updateUser(
  id: number, updates: Partial<User>
): Promise<{ ok: boolean; message: string }> {
  if (MOCK_ENABLED) {
    const u = mockUsers.find((x) => x.id === id);
    if (u) Object.assign(u, updates);
    return { ok: true, message: 'Usuario actualizado (modo demo).' };
  }
  const { error } = await db().from('users').update(updates).eq('id', id);
  if (error) return { ok: false, message: 'Error al actualizar.' };
  return { ok: true, message: 'Usuario actualizado.' };
}

export async function getUsersByRole(role: Role): Promise<User[]> {
  if (MOCK_ENABLED) return mockGetUsersByRole(role);
  const { data } = await db()
    .from('users')
    .select('id,username,role,activo,nombre')
    .eq('role', role)
    .eq('activo', true);
  return data ?? [];
}

// ─── PRODUCTS ────────────────────────────────────────────────────────────────
export async function getAllProducts(opts: {
  includeInactive?: boolean;
  includeOutOfStock?: boolean;
} = {}): Promise<Product[]> {
  if (MOCK_ENABLED) {
    let products = opts.includeInactive ? mockProducts : mockProducts.filter((p) => p.activo);
    if (!opts.includeOutOfStock) {
      products = products.filter((p) => p.stock > 0 || p.stock_unidades > 0 || p.stock_kg > 0);
    }
    return products;
  }
  let q = db().from('products').select('*');
  if (!opts.includeInactive) q = q.eq('activo', true);
  const { data } = await q.order('descripcion');
  let products = data ?? [];
  if (!opts.includeOutOfStock) {
    products = products.filter(
      (p) => p.stock > 0 || p.stock_unidades > 0 || p.stock_kg > 0
    );
  }
  return products;
}

export async function getProductById(id: number): Promise<Product | null> {
  if (MOCK_ENABLED) return mockProducts.find((p) => p.id === id) ?? null;
  const { data } = await db().from('products').select('*').eq('id', id).single();
  return data ?? null;
}

export async function createProduct(
  p: Omit<Product, 'id' | 'created_at'>
): Promise<{ ok: boolean; message: string; id?: number }> {
  if (MOCK_ENABLED) {
    const id = Math.max(...mockProducts.map((x) => x.id)) + 1;
    mockProducts.push({ ...p, id, created_at: new Date().toISOString() });
    return { ok: true, message: 'Producto creado (modo demo).', id };
  }
  const { data, error } = await db().from('products').insert(p).select('id').single();
  if (error) return { ok: false, message: 'Error al crear producto.' };
  return { ok: true, message: 'Producto creado.', id: data.id };
}

export async function updateProduct(
  id: number, updates: Partial<Product>
): Promise<{ ok: boolean; message: string }> {
  if (MOCK_ENABLED) {
    const p = mockProducts.find((x) => x.id === id);
    if (p) Object.assign(p, updates);
    return { ok: true, message: 'Producto actualizado (modo demo).' };
  }
  const { error } = await db().from('products').update(updates).eq('id', id);
  if (error) return { ok: false, message: 'Error al actualizar.' };
  return { ok: true, message: 'Producto actualizado.' };
}

export async function deleteProduct(id: number): Promise<{ ok: boolean; message: string }> {
  if (MOCK_ENABLED) {
    const idx = mockProducts.findIndex((x) => x.id === id);
    if (idx >= 0) mockProducts.splice(idx, 1);
    return { ok: true, message: 'Producto eliminado (modo demo).' };
  }
  const { data: items } = await db().from('order_items').select('id').eq('product_id', id).limit(1);
  if (items && items.length > 0) {
    return { ok: false, message: 'No se puede eliminar: tiene pedidos asociados. Desactívalo.' };
  }
  const { error } = await db().from('products').delete().eq('id', id);
  if (error) return { ok: false, message: 'Error al eliminar.' };
  return { ok: true, message: 'Producto eliminado.' };
}

export async function getLowStockProducts(): Promise<Product[]> {
  if (MOCK_ENABLED) {
    return mockProducts.filter((p) => p.activo && p.stock > 0 && p.stock <= p.stock_minimo);
  }
  const { data } = await db()
    .from('products')
    .select('*')
    .eq('activo', true)
    .gt('stock', 0)
    .lte('stock', db().from('products').select('stock_minimo') as unknown as number);
  // Supabase doesn't support column comparisons in filters, so we do it in JS
  const { data: all } = await db().from('products').select('*').eq('activo', true).gt('stock', 0);
  return (all ?? []).filter((p) => p.stock <= p.stock_minimo);
}

export async function getOutOfStockProducts(): Promise<Product[]> {
  if (MOCK_ENABLED) {
    return mockProducts.filter((p) => p.activo && p.stock <= 0 && p.stock_unidades <= 0 && p.stock_kg <= 0);
  }
  const { data } = await db()
    .from('products')
    .select('*')
    .eq('activo', true)
    .lte('stock', 0)
    .lte('stock_unidades', 0)
    .lte('stock_kg', 0);
  return data ?? [];
}

// ─── ORDERS ──────────────────────────────────────────────────────────────────
interface OrderWithItems extends Order {
  items: (OrderItem & { descripcion: string })[];
}

export async function getOrders(opts: {
  status?: OrderStatus;
  userId?: number;
  repartidorId?: number;
  includeCosts?: boolean;
} = {}): Promise<OrderWithItems[]> {
  if (MOCK_ENABLED) return mockGetOrders(opts);
  let q = db()
    .from('orders')
    .select(`
      *,
      user:users!orders_user_id_fkey(username),
      repartidor:users!orders_repartidor_id_fkey(username),
      items:order_items(*, product:products(descripcion))
    `)
    .order('fecha', { ascending: false });

  if (opts.status) q = q.eq('status', opts.status);
  if (opts.userId) q = q.eq('user_id', opts.userId);
  if (opts.repartidorId) q = q.eq('repartidor_id', opts.repartidorId);

  const { data } = await q;

  return (data ?? []).map((o: any) => ({
    ...o,
    username: o.user?.username,
    repartidor: o.repartidor?.username,
    items: (o.items ?? []).map((item: any) => ({
      ...item,
      descripcion: buildItemDescription(item),
    })),
  }));
}

function buildItemDescription(item: any): string {
  const base = item.product?.descripcion ?? '(eliminado)';
  if (item.presentacion === 'caja') return `${base} (caja)`;
  if (item.presentacion === 'kg') return `${base} (kg)`;
  return base;
}

export async function getOrderById(id: number): Promise<OrderWithItems | null> {
  const orders = await getOrders({});
  return orders.find((o) => o.id === id) ?? null;
}

export async function getPendingCount(): Promise<number> {
  if (MOCK_ENABLED) return mockGetOrders({ status: 'pendiente' }).length;
  const { count } = await db()
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pendiente');
  return count ?? 0;
}

export async function createOrder(
  userId: number, cart: Cart
): Promise<{ ok: boolean; message: string; orderId?: number }> {
  if (MOCK_ENABLED) {
    const orderId = Math.max(...mockOrders.map((o) => o.id)) + 1;
    const items = Object.entries(cart).map(([pidStr, item], i) => {
      const product = mockProducts.find((p) => p.id === Number(pidStr));
      const cantidad = item.cantidad_kg || item.cantidad_unidades || item.cantidad_cajas || 1;
      return {
        id: orderId * 100 + i, order_id: orderId, product_id: Number(pidStr),
        cantidad, precio_unitario: product?.precio_venta ?? 0, costo_unitario: product?.precio_costo ?? 0,
        presentacion: item.tipo_medida === 'kg' ? 'kg' as const : 'unidad' as const,
        descripcion: product?.descripcion ?? '(eliminado)',
      };
    });
    const total = items.reduce((sum, i) => sum + i.cantidad * i.precio_unitario, 0);
    const user = mockUsers.find((u) => u.id === userId);
    mockOrders.push({ id: orderId, user_id: userId, username: user?.username, status: 'pendiente', total_pedido: total, fecha: new Date().toISOString(), items });
    return { ok: true, message: `Pedido #${orderId} confirmado (modo demo).`, orderId };
  }
  const supabase = db();

  // Fetch all products
  const productIds = Object.keys(cart).map(Number);
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .in('id', productIds);

  if (!products) return { ok: false, message: 'Error al obtener productos.' };

  const productMap = new Map(products.map((p) => [p.id, p]));

  // Calculate total & build items
  let total = 0;
  const itemsToInsert: Omit<OrderItem, 'id' | 'order_id'>[] = [];
  const stockUpdates: { id: number; updates: Partial<Product> }[] = [];

  for (const [pidStr, item] of Object.entries(cart)) {
    const pid = Number(pidStr);
    const product = productMap.get(pid);
    if (!product || !product.activo) return { ok: false, message: 'Producto no disponible.' };

    if (item.tipo_medida === 'kg') {
      total += product.precio_venta * item.cantidad_kg;
      itemsToInsert.push({
        product_id: pid,
        cantidad: item.cantidad_kg,
        precio_unitario: product.precio_venta,
        costo_unitario: product.precio_costo,
        presentacion: 'kg',
      });
      stockUpdates.push({ id: pid, updates: { stock: product.stock - item.cantidad_kg } });

    } else if (item.tipo_medida === 'kg_caja') {
      const kpc = product.kgs_por_caja ?? 1;
      let newStock = product.stock;
      let newStockKg = product.stock_kg;

      if (item.cantidad_cajas > 0) {
        total += product.precio_venta * item.cantidad_cajas;
        newStock -= item.cantidad_cajas;
        itemsToInsert.push({
          product_id: pid,
          cantidad: item.cantidad_cajas,
          precio_unitario: product.precio_venta,
          costo_unitario: product.precio_costo,
          presentacion: 'caja',
        });
      }
      if (item.cantidad_kg > 0) {
        if (newStockKg < item.cantidad_kg) {
          const needed = item.cantidad_kg - newStockKg;
          const cajasToOpen = Math.ceil(needed / kpc);
          newStock -= cajasToOpen;
          newStockKg += cajasToOpen * kpc;
        }
        newStockKg -= item.cantidad_kg;
        const unitPrice = product.precio_venta / kpc;
        total += unitPrice * item.cantidad_kg;
        itemsToInsert.push({
          product_id: pid,
          cantidad: item.cantidad_kg,
          precio_unitario: Math.round(unitPrice * 10000) / 10000,
          costo_unitario: Math.round((product.precio_costo / kpc) * 10000) / 10000,
          presentacion: 'kg',
        });
      }
      stockUpdates.push({ id: pid, updates: { stock: newStock, stock_kg: newStockKg } });

    } else {
      // unidad
      const upc = product.unidades_por_caja ?? 1;
      let newStock = product.stock;
      let newStockUds = product.stock_unidades;

      if (item.cantidad_cajas > 0) {
        total += product.precio_venta * item.cantidad_cajas;
        newStock -= item.cantidad_cajas;
        itemsToInsert.push({
          product_id: pid,
          cantidad: item.cantidad_cajas,
          precio_unitario: product.precio_venta,
          costo_unitario: product.precio_costo,
          presentacion: 'caja',
        });
      }
      if (item.cantidad_unidades > 0) {
        if (newStockUds < item.cantidad_unidades) {
          const needed = item.cantidad_unidades - newStockUds;
          const cajasToOpen = Math.ceil(needed / upc);
          newStock -= cajasToOpen;
          newStockUds += cajasToOpen * upc;
        }
        newStockUds -= item.cantidad_unidades;
        const unitPrice = product.precio_venta / upc;
        total += unitPrice * item.cantidad_unidades;
        itemsToInsert.push({
          product_id: pid,
          cantidad: item.cantidad_unidades,
          precio_unitario: Math.round(unitPrice * 10000) / 10000,
          costo_unitario: Math.round((product.precio_costo / upc) * 10000) / 10000,
          presentacion: 'unidad',
        });
      }
      stockUpdates.push({ id: pid, updates: { stock: newStock, stock_unidades: newStockUds } });
    }
  }

  // Create order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({ user_id: userId, status: 'pendiente', total_pedido: total })
    .select('id')
    .single();

  if (orderError || !order) return { ok: false, message: 'Error al crear pedido.' };

  // Insert items
  const items = itemsToInsert.map((i) => ({ ...i, order_id: order.id }));
  const { error: itemsError } = await supabase.from('order_items').insert(items);
  if (itemsError) {
    await supabase.from('orders').delete().eq('id', order.id);
    return { ok: false, message: 'Error al guardar los items.' };
  }

  // Update stock
  for (const { id, updates } of stockUpdates) {
    await supabase.from('products').update(updates).eq('id', id);
  }

  return { ok: true, message: `Pedido #${order.id} confirmado.`, orderId: order.id };
}

export async function updateOrderStatus(
  orderId: number,
  newStatus: OrderStatus,
  actorRole: string,
  notaCierre?: string
): Promise<{ ok: boolean; message: string }> {
  if (MOCK_ENABLED) {
    const mockOrder = mockOrders.find((o) => o.id === orderId);
    if (!mockOrder) return { ok: false, message: 'Pedido no encontrado.' };
    mockOrder.status = newStatus;
    if (notaCierre) mockOrder.nota_cierre = notaCierre;
    return { ok: true, message: `Pedido #${orderId} → '${newStatus}' (modo demo).` };
  }
  const { data: order } = await db().from('orders').select('status').eq('id', orderId).single();
  if (!order) return { ok: false, message: 'Pedido no encontrado.' };

  const VALID: Record<string, string[]> = {
    pendiente: ['preparando'],
    preparando: ['en reparto'],
    'en reparto': ['completado'],
    completado: [],
  };

  if (order.status === 'completado') return { ok: false, message: 'Pedido ya completado.' };
  if (actorRole === 'facturador') return { ok: false, message: 'Sin permiso.' };

  if (actorRole !== 'admin') {
    if (!VALID[order.status]?.includes(newStatus)) {
      return { ok: false, message: `No se puede pasar de '${order.status}' a '${newStatus}'.` };
    }
    if (newStatus === 'completado' && actorRole !== 'repartidor') {
      return { ok: false, message: 'Solo el repartidor puede completar.' };
    }
  }

  if (newStatus === 'completado' && !notaCierre) {
    return { ok: false, message: 'Nota de cierre requerida.' };
  }

  const updates: Record<string, unknown> = { status: newStatus };
  if (notaCierre) updates.nota_cierre = notaCierre;

  const { error } = await db().from('orders').update(updates).eq('id', orderId);
  if (error) return { ok: false, message: 'Error al actualizar.' };
  return { ok: true, message: `Pedido #${orderId} → '${newStatus}'.` };
}

export async function assignRepartidor(
  orderId: number, repartidorId: number
): Promise<{ ok: boolean; message: string }> {
  if (MOCK_ENABLED) {
    const mockOrder = mockOrders.find((o) => o.id === orderId);
    if (!mockOrder) return { ok: false, message: 'Pedido no encontrado.' };
    if (mockOrder.status !== 'preparando') {
      return { ok: false, message: `Estado actual: '${mockOrder.status}'. Debe estar en 'preparando'.` };
    }
    mockOrder.repartidor_id = repartidorId;
    mockOrder.repartidor = mockUsers.find((u) => u.id === repartidorId)?.username;
    mockOrder.status = 'en reparto';
    return { ok: true, message: `Pedido #${orderId} asignado y en reparto (modo demo).` };
  }
  const { data: order } = await db().from('orders').select('status').eq('id', orderId).single();
  if (!order) return { ok: false, message: 'Pedido no encontrado.' };
  if (order.status !== 'preparando') {
    return { ok: false, message: `Estado actual: '${order.status}'. Debe estar en 'preparando'.` };
  }
  const { error } = await db()
    .from('orders')
    .update({ repartidor_id: repartidorId, status: 'en reparto' })
    .eq('id', orderId);
  if (error) return { ok: false, message: 'Error al asignar.' };
  return { ok: true, message: `Pedido #${orderId} asignado y en reparto.` };
}

export async function cancelOrder(
  orderId: number, userId: number
): Promise<{ ok: boolean; message: string }> {
  if (MOCK_ENABLED) {
    const idx = mockOrders.findIndex((o) => o.id === orderId && o.user_id === userId);
    if (idx < 0) return { ok: false, message: 'Pedido no encontrado.' };
    if (mockOrders[idx].status !== 'pendiente') {
      return { ok: false, message: 'Solo se puede cancelar pedidos pendientes.' };
    }
    mockOrders.splice(idx, 1);
    return { ok: true, message: 'Pedido cancelado (modo demo).' };
  }
  const { data: order } = await db()
    .from('orders')
    .select('*, items:order_items(*, product:products(*))')
    .eq('id', orderId)
    .eq('user_id', userId)
    .single();

  if (!order) return { ok: false, message: 'Pedido no encontrado.' };
  if (order.status !== 'pendiente') {
    return { ok: false, message: 'Solo se puede cancelar pedidos pendientes.' };
  }

  // Restore stock
  for (const item of order.items ?? []) {
    const p = item.product;
    if (!p) continue;
    const updates: Record<string, number> = {};
    if (item.presentacion === 'unidad') {
      updates.stock_unidades = p.stock_unidades + item.cantidad;
      const upc = p.unidades_por_caja ?? 1;
      const fullBoxes = Math.floor(updates.stock_unidades / upc);
      if (fullBoxes > 0) {
        updates.stock = p.stock + fullBoxes;
        updates.stock_unidades -= fullBoxes * upc;
      }
    } else {
      updates.stock = p.stock + item.cantidad;
    }
    await db().from('products').update(updates).eq('id', p.id);
  }

  await db().from('orders').delete().eq('id', orderId);
  return { ok: true, message: 'Pedido cancelado.' };
}

export async function deleteOrder(orderId: number): Promise<{ ok: boolean; message: string }> {
  if (MOCK_ENABLED) {
    const idx = mockOrders.findIndex((o) => o.id === orderId);
    if (idx < 0) return { ok: false, message: 'Pedido no encontrado.' };
    mockOrders.splice(idx, 1);
    return { ok: true, message: `Pedido #${orderId} eliminado (modo demo).` };
  }
  const { data: order } = await db()
    .from('orders')
    .select('status, items:order_items(*, product:products(*))')
    .eq('id', orderId)
    .single();

  if (!order) return { ok: false, message: 'Pedido no encontrado.' };

  if (order.status !== 'completado') {
    for (const item of order.items ?? []) {
      const p = item.product;
      if (!p) continue;
      const updates: Record<string, number> = { stock: p.stock + item.cantidad };
      await db().from('products').update(updates).eq('id', p.id);
    }
  }

  await db().from('orders').delete().eq('id', orderId);
  return { ok: true, message: `Pedido #${orderId} eliminado.` };
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
export async function getFinancialSummary(): Promise<FinancialSummary> {
  if (MOCK_ENABLED) return mockGetFinancialSummary();
  const { data: items } = await db()
    .from('order_items')
    .select('cantidad, precio_unitario, costo_unitario, order:orders!inner(status)')
    .eq('order.status', 'completado');

  let ventas = 0, costos = 0;
  for (const item of items ?? []) {
    ventas += item.cantidad * item.precio_unitario;
    costos += item.cantidad * item.costo_unitario;
  }
  return { ventas_totales: ventas, costo_total: costos, ganancias: ventas - costos };
}

export async function getDailyFinancials(): Promise<DailyFinancial[]> {
  if (MOCK_ENABLED) return mockGetDailyFinancials();
  const { data: orders } = await db()
    .from('orders')
    .select('fecha, items:order_items(cantidad, precio_unitario, costo_unitario)')
    .eq('status', 'completado')
    .order('fecha');

  const byDay = new Map<string, DailyFinancial>();
  for (const order of orders ?? []) {
    const day = order.fecha.split('T')[0];
    if (!byDay.has(day)) byDay.set(day, { fecha: day, ventas: 0, costos: 0, ganancias: 0 });
    const d = byDay.get(day)!;
    for (const item of order.items ?? []) {
      d.ventas += item.cantidad * item.precio_unitario;
      d.costos += item.cantidad * item.costo_unitario;
    }
    d.ganancias = d.ventas - d.costos;
  }
  return Array.from(byDay.values());
}
