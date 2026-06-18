import { requireRole } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getOrders, getUsersByRole, getLowStockProducts, getOutOfStockProducts } from '@/lib/db';
import { FacturadorOrdersClient } from './orders-client';

export default async function FacturadorOrdersPage() {
  try { await requireRole('facturador'); } catch { redirect('/login'); }

  const [orders, repartidores, lowStock, outOfStock] = await Promise.all([
    getOrders({}),
    getUsersByRole('repartidor'),
    getLowStockProducts(),
    getOutOfStockProducts(),
  ]);

  return (
    <FacturadorOrdersClient
      orders={orders}
      repartidores={repartidores}
      lowStock={lowStock}
      outOfStock={outOfStock}
    />
  );
}
