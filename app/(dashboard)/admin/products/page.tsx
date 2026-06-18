import { requireRole } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getAllProducts } from '@/lib/db';
import { ProductsClient } from './products-client';

export default async function AdminProductsPage() {
  try {
    await requireRole('admin');
  } catch {
    redirect('/login');
  }

  const products = await getAllProducts({ includeInactive: true, includeOutOfStock: true });
  return <ProductsClient products={products} />;
}
