import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';

export default async function HomePage() {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  const roleRedirect: Record<string, string> = {
    admin: '/admin/dashboard',
    facturador: '/facturador/orders',
    repartidor: '/repartidor/orders',
    usuario: '/usuario/catalog',
  };

  redirect(roleRedirect[session.role] ?? '/login');
}
