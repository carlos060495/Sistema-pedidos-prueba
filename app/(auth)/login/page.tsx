'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShoppingCart, Loader2, Eye, EyeOff, Package, Truck, ReceiptText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ username: '', password: '' });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
        return;
      }

      const role = data.user.role;
      const redirectMap: Record<string, string> = {
        admin: '/admin/dashboard',
        facturador: '/facturador/orders',
        repartidor: '/repartidor/orders',
        usuario: '/usuario/catalog',
      };

      router.push(redirectMap[role] ?? '/');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left — form */}
      <div className="flex flex-col justify-center px-8 py-12 sm:px-16 bg-white">
        {/* Logo */}
        <div className="mb-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-200">
              <ShoppingCart className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">Sistema Pedidos</span>
          </div>
        </div>

        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Bienvenido de vuelta</h1>
          <p className="mt-2 text-slate-500">Ingresa tus credenciales para continuar</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 w-full max-w-sm">
          <div className="space-y-1.5">
            <Label htmlFor="username" className="text-sm font-medium text-slate-700">
              Usuario
            </Label>
            <Input
              id="username"
              placeholder="Tu nombre de usuario"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
              autoComplete="username"
              className="h-11 border-slate-200 bg-slate-50 focus:bg-white transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm font-medium text-slate-700">
              Contraseña
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                autoComplete="current-password"
                className="h-11 pr-10 border-slate-200 bg-slate-50 focus:bg-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-200 transition-all"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Ingresando...
              </>
            ) : (
              'Iniciar Sesión'
            )}
          </Button>
        </form>

        <p className="mt-6 text-sm text-slate-500">
          ¿No tienes cuenta?{' '}
          <Link href="/register" className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
            Regístrate aquí
          </Link>
        </p>

        {process.env.NEXT_PUBLIC_MOCK_DATA === 'true' && (
          <div className="mt-8 w-full max-w-sm rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-xs font-semibold text-amber-800 mb-2">
              Modo demo — sin Supabase conectado
            </p>
            <p className="text-xs text-amber-700 mb-3">
              Acceso rápido (cualquier contraseña funciona):
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { user: 'admin', label: 'Admin' },
                { user: 'facturador1', label: 'Facturador' },
                { user: 'repartidor1', label: 'Repartidor' },
                { user: 'usuario1', label: 'Usuario' },
              ].map(({ user, label }) => (
                <button
                  key={user}
                  type="button"
                  onClick={() => setForm({ username: user, password: 'demo' })}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100 transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right — decorative panel */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 p-12 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-400/10 rounded-full blur-2xl" />

        {/* Top badge */}
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-200 backdrop-blur-sm border border-white/10">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Sistema en línea
          </span>
        </div>

        {/* Center content */}
        <div className="relative z-10 space-y-8">
          <div className="space-y-3">
            <h2 className="text-3xl font-bold text-white leading-tight">
              Gestión de pedidos<br />
              <span className="text-indigo-300">sin complicaciones</span>
            </h2>
            <p className="text-indigo-200/70 text-base leading-relaxed max-w-xs">
              Administra productos, pedidos y entregas desde un solo lugar, con acceso por roles.
            </p>
          </div>

          {/* Feature pills */}
          <div className="space-y-3">
            {[
              { icon: Package, label: 'Control de inventario en tiempo real' },
              { icon: ReceiptText, label: 'Facturación integrada por rol' },
              { icon: Truck, label: 'Seguimiento de entregas' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm border border-white/10">
                  <Icon className="h-4 w-4 text-indigo-300" />
                </div>
                <span className="text-sm text-indigo-100/80">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <p className="relative z-10 text-xs text-indigo-300/50">© 2025 Sistema Pedidos</p>
      </div>
    </div>
  );
}
