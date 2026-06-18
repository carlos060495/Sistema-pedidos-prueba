'use client';

import { TrendingUp, DollarSign, ShoppingCart, AlertTriangle, Package, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { FinancialSummary, DailyFinancial, Product } from '@/types';

interface Props {
  summary: FinancialSummary;
  daily: DailyFinancial[];
  pendingCount: number;
  lowStock: Product[];
  outOfStock: Product[];
}

const kpiConfig = [
  {
    key: 'ventas_totales' as const,
    title: 'Ventas Totales',
    icon: DollarSign,
    gradient: 'from-blue-500 to-blue-600',
    bg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    border: 'border-blue-100',
  },
  {
    key: 'ganancias' as const,
    title: 'Ganancias',
    icon: TrendingUp,
    gradient: 'from-emerald-500 to-emerald-600',
    bg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    border: 'border-emerald-100',
  },
];

export function DashboardClient({ summary, daily, pendingCount, lowStock, outOfStock }: Props) {
  const kpis = [
    {
      title: 'Ventas Totales',
      value: formatCurrency(summary.ventas_totales),
      icon: DollarSign,
      bg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      trend: '+12%',
      trendUp: true,
    },
    {
      title: 'Ganancias',
      value: formatCurrency(summary.ganancias),
      icon: TrendingUp,
      bg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      trend: '+8%',
      trendUp: true,
    },
    {
      title: 'Pedidos Pendientes',
      value: pendingCount.toString(),
      icon: ShoppingCart,
      bg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      trend: pendingCount > 0 ? `${pendingCount} activos` : 'Al día',
      trendUp: false,
    },
    {
      title: 'Alertas de Stock',
      value: (lowStock.length + outOfStock.length).toString(),
      icon: AlertTriangle,
      bg: 'bg-red-50',
      iconColor: 'text-red-500',
      trend: outOfStock.length > 0 ? `${outOfStock.length} sin stock` : 'Stock bajo',
      trendUp: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Resumen financiero y alertas del sistema</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.title}
            className="group relative rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{kpi.title}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{kpi.value}</p>
              </div>
              <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', kpi.bg)}>
                <kpi.icon className={cn('h-5 w-5', kpi.iconColor)} />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1">
              <span className="text-xs text-slate-400">{kpi.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      {daily.length > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Rendimiento Financiero</h2>
              <p className="text-xs text-slate-400 mt-0.5">Ventas, costos y ganancias diarias</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={daily} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="fecha"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₡${(v / 1000).toFixed(0)}k`}
                width={60}
              />
              <Tooltip
                contentStyle={{
                  background: '#0f172a',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#f8fafc',
                  fontSize: '12px',
                  padding: '8px 12px',
                }}
                labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                formatter={(value: number, name: string) => [formatCurrency(value), name]}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '12px', color: '#64748b', paddingTop: '16px' }}
              />
              <Line
                type="monotone"
                dataKey="ventas"
                stroke="#6366f1"
                strokeWidth={2}
                name="Ventas"
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
              <Line
                type="monotone"
                dataKey="costos"
                stroke="#f43f5e"
                strokeWidth={2}
                name="Costos"
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
              <Line
                type="monotone"
                dataKey="ganancias"
                stroke="#10b981"
                strokeWidth={2}
                name="Ganancias"
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Stock alerts */}
      {(outOfStock.length > 0 || lowStock.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {outOfStock.length > 0 && (
            <div className="rounded-2xl border border-red-100 bg-red-50/40 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-100">
                  <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
                </div>
                <h3 className="text-sm font-semibold text-red-700">
                  Sin Stock
                  <span className="ml-2 inline-flex items-center justify-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600">
                    {outOfStock.length}
                  </span>
                </h3>
              </div>
              <ul className="space-y-2">
                {outOfStock.map((p) => (
                  <li key={p.id} className="flex items-center gap-2.5 rounded-lg bg-white/60 px-3 py-2">
                    <Package className="h-3.5 w-3.5 shrink-0 text-red-400" />
                    <span className="text-sm text-slate-700 truncate">{p.descripcion}</span>
                    <Badge variant="destructive" className="ml-auto text-[10px] px-1.5 py-0">0</Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {lowStock.length > 0 && (
            <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                </div>
                <h3 className="text-sm font-semibold text-amber-700">
                  Stock Bajo
                  <span className="ml-2 inline-flex items-center justify-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-600">
                    {lowStock.length}
                  </span>
                </h3>
              </div>
              <ul className="space-y-2">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex items-center gap-2.5 rounded-lg bg-white/60 px-3 py-2">
                    <Package className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span className="text-sm text-slate-700 truncate">{p.descripcion}</span>
                    <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0 border-amber-300 text-amber-700 bg-amber-50">
                      {p.stock}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
