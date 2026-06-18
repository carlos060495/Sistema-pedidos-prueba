import { getAllProducts, getUsersByRole } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { CreateOrderClient } from './create-order-client';

export default async function CreateOrderPage() {
  await requireRole('admin', 'facturador');
  const [products, usuarios] = await Promise.all([
    getAllProducts(),
    getUsersByRole('usuario'),
  ]);
  const available = products.filter((p) => p.activo && p.stock > 0);
  return <CreateOrderClient products={available} usuarios={usuarios} />;
}
