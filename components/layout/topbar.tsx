'use client';

import { useRouter, usePathname } from 'next/navigation';
import { LogOut, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { SessionPayload } from '@/types';
import { cn } from '@/lib/utils';

interface TopBarProps {
  session: SessionPayload;
}

const routeLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  orders: 'Pedidos',
  products: 'Productos',
  users: 'Usuarios',
  'create-order': 'Crear Pedido',
  catalog: 'Catálogo',
  cart: 'Mi Carrito',
  profile: 'Mi Perfil',
  admin: 'Admin',
  facturador: 'Facturador',
  repartidor: 'Repartidor',
  usuario: 'Cliente',
};

export function TopBar({ session }: TopBarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs = segments.map((seg) => routeLabels[seg] ?? seg);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const initials = session.username.slice(0, 2).toUpperCase();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-100 bg-white px-6 gap-4">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm">
        {breadcrumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-300" />}
            <span className={cn(
              i === breadcrumbs.length - 1
                ? 'font-semibold text-slate-800'
                : 'text-slate-400'
            )}>
              {crumb}
            </span>
          </span>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* User chip */}
        <div className="hidden sm:flex items-center gap-2 rounded-full bg-slate-50 border border-slate-100 pl-1 pr-3 py-1">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-[10px] font-bold text-white">
            {initials}
          </div>
          <span className="text-xs font-medium text-slate-700">{session.username}</span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="gap-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors h-8 px-3 text-xs font-medium"
        >
          <LogOut className="h-3.5 w-3.5" />
          Salir
        </Button>
      </div>
    </header>
  );
}
