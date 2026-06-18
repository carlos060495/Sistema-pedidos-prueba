import { getAllProducts } from '@/lib/db';
import { ReadOnlyCatalog } from '@/components/products/readonly-catalog';

export default async function RepartidorCatalogPage() {
  const products = await getAllProducts({ includeInactive: false, includeOutOfStock: true });
  return <ReadOnlyCatalog products={products} title="Catálogo" />;
}
