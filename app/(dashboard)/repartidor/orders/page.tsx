import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getOrders } from '@/lib/db';
import { RepartidorOrdersClient } from './orders-client';

export default async function RepartidorOrdersPage() {
  const session = await getSession();
  if (!session || session.role !== 'repartidor') redirect('/login');

  const orders = await getOrders({ repartidorId: session.id });
  return <RepartidorOrdersClient orders={orders} />;
}
