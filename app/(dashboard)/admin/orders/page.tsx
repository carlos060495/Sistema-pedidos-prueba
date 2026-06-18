import { requireRole } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getOrders, getUsersByRole } from '@/lib/db';
import { AdminOrdersClient } from './orders-client';

export default async function AdminOrdersPage() {
  try {
    await requireRole('admin');
  } catch {
    redirect('/login');
  }

  const [orders, repartidores] = await Promise.all([
    getOrders({}),
    getUsersByRole('repartidor'),
  ]);

  return <AdminOrdersClient orders={orders} repartidores={repartidores} />;
}
