import { getAllProducts } from '@/lib/db';
import { CatalogClient } from './catalog-client';

export default async function UserCatalogPage() {
  const products = await getAllProducts({ includeInactive: false, includeOutOfStock: false });
  return <CatalogClient products={products} />;
}
