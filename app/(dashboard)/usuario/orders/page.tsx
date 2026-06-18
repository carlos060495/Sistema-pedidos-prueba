import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getOrders } from '@/lib/db';
import { UserOrdersClient } from './orders-client';

export default async function UserOrdersPage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const orders = await getOrders({ userId: session.id });
  return <UserOrdersClient orders={orders} />;
}
