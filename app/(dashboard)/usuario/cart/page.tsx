import { redirect } from 'next/navigation';

// The cart lives inline on the catalog page — redirect there
export default function CartPage() {
  redirect('/usuario/catalog');
}
