'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, Package, ClipboardList, PlusCircle,
  ShoppingBag, Truck, ShoppingCart, User, ReceiptText,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SessionPayload } from '@/types';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const navByRole: Record<string, NavItem[]> = {
  admin: [
    { label: 'Dashboard', href: '/admin/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'Usuarios', href: '/admin/users', icon: <Users className="h-4 w-4" /> },
    { label: 'Productos', href: '/admin/products', icon: <Package className="h-4 w-4" /> },
    { label: 'Pedidos', href: '/admin/orders', icon: <ClipboardList className="h-4 w-4" /> },
    { label: 'Crear Pedido', href: '/admin/create-order', icon: <PlusCircle className="h-4 w-4" /> },
  ],
  facturador: [
    { label: 'Pedidos', href: '/facturador/orders', icon: <ReceiptText className="h-4 w-4" /> },
    { label: 'Catálogo', href: '/facturador/catalog', icon: <ShoppingBag className="h-4 w-4" /> },
  ],
  repartidor: [
    { label: 'Mis Entregas', href: '/repartidor/orders', icon: <Truck className="h-4 w-4" /> },
    { label: 'Catálogo', href: '/repartidor/catalog', icon: <ShoppingBag className="h-4 w-4" /> },
  ],
  usuario: [
    { label: 'Catálogo', href: '/usuario/catalog', icon: <ShoppingBag className="h-4 w-4" /> },
    { label: 'Mi Carrito', href: '/usuario/cart', icon: <ShoppingCart className="h-4 w-4" /> },
    { label: 'Mis Pedidos', href: '/usuario/orders', icon: <ClipboardList className="h-4 w-4" /> },
    { label: 'Mi Perfil', href: '/usuario/profile', icon: <User className="h-4 w-4" /> },
  ],
};

const roleBadge: Record<string, { label: string; color: string }> = {
  admin: { label: 'Admin', color: 'bg-violet-500/20 text-violet-300 border-violet-500/30' },
  facturador: { label: 'Facturador', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  repartidor: { label: 'Repartidor', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  usuario: { label: 'Cliente', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
};

interface SidebarProps {
  session: SessionPayload;
}

export function Sidebar({ session }: SidebarProps) {
  const pathname = usePathname();
  const items = navByRole[session.role] ?? [];
  const badge = roleBadge[session.role];
  const initials = session.username.slice(0, 2).toUpperCase();

  return (
    <aside className="hidden w-64 flex-col bg-slate-950 md:flex border-r border-slate-800/60">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-5 border-b border-slate-800/60">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-900">
          <ShoppingCart className="h-4 w-4 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-white tracking-tight">Sistema Pedidos</p>
        </div>
      </div>

      {/* Nav label */}
      <div className="px-5 pt-6 pb-2">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">Menú</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                active
                  ? 'bg-indigo-600/15 text-indigo-400 shadow-sm'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
              )}
            >
              {/* Active indicator */}
              <span
                className={cn(
                  'absolute left-0 h-5 w-0.5 rounded-r-full bg-indigo-500 transition-all duration-150',
                  active ? 'opacity-100' : 'opacity-0'
                )}
              />
              <span className={cn(
                'transition-colors duration-150',
                active ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'
              )}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User info */}
      <div className="border-t border-slate-800/60 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-lg">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-200">{session.username}</p>
            {badge && (
              <span className={cn(
                'inline-flex items-center rounded-full border px-1.5 py-0 text-[10px] font-medium mt-0.5',
                badge.color
              )}>
                {badge.label}
              </span>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
