'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  formatCurrency, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS,
  NOTA_CIERRE_OPTIONS, getNextStatus,
} from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import type { Order, User, OrderStatus } from '@/types';

interface Props {
  orders: Order[];
  repartidores: User[];
}

export function AdminOrdersClient({ orders: initialOrders, repartidores }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [notaCierre, setNotaCierre] = useState('');

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  async function advanceStatus(order: Order) {
    const next = getNextStatus(order.status as OrderStatus);
    if (!next) return;

    if (next === 'completado' && !notaCierre) {
      toast({ title: 'Error', description: 'Selecciona la nota de cierre primero.', variant: 'destructive' });
      return;
    }

    setLoadingId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next, nota_cierre: next === 'completado' ? notaCierre : undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: '¡Actualizado!', description: data.message });
      setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, status: next as OrderStatus } : o));
      setNotaCierre('');
    } finally {
      setLoadingId(null);
    }
  }

  async function assignRepartidor(orderId: number, repartidorId: number) {
    setLoadingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'assign', repartidor_id: repartidorId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: 'Asignado', description: data.message });
      router.refresh();
    } finally {
      setLoadingId(null);
    }
  }

  const statusOptions: (OrderStatus | 'all')[] = ['all', 'pendiente', 'preparando', 'en reparto', 'completado'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Pedidos</h1>
          <p className="text-muted-foreground">{filtered.length} pedidos</p>
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as OrderStatus | 'all')}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {(['pendiente','preparando','en reparto','completado'] as OrderStatus[]).map((s) => (
              <SelectItem key={s} value={s}>{ORDER_STATUS_LABELS[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <motion.div className="space-y-4" variants={staggerContainer} initial="hidden" animate="show">
        {filtered.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No hay pedidos en este estado.
            </CardContent>
          </Card>
        )}

        {filtered.map((order) => {
          const next = getNextStatus(order.status as OrderStatus);
          return (
            <motion.div key={order.id} variants={fadeInUp}>
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">Pedido #{order.id}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {order.username} · {formatDate(order.fecha)}
                    </p>
                    {order.repartidor && (
                      <p className="text-xs text-muted-foreground">Repartidor: {order.repartidor}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={ORDER_STATUS_COLORS[order.status as OrderStatus]}>
                      {ORDER_STATUS_LABELS[order.status as OrderStatus]}
                    </Badge>
                    <span className="font-semibold">{formatCurrency(order.total_pedido)}</span>
                  </div>
                </div>
              </CardHeader>

              {(order.items ?? []).length > 0 && (
                <CardContent className="pt-0 pb-3">
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {(order.items ?? []).map((item) => (
                      <li key={item.id}>
                        {item.descripcion} × {item.cantidad} = {formatCurrency((item.subtotal ?? 0))}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              )}

              {/* Actions */}
              {order.status !== 'completado' && order.status !== 'cancelado' && (
                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-2">
                    {/* Assign repartidor when in preparando */}
                    {order.status === 'preparando' && !order.repartidor_id && (
                      <Select onValueChange={(v) => assignRepartidor(order.id, Number(v))}>
                        <SelectTrigger className="w-52">
                          <SelectValue placeholder="Asignar repartidor…" />
                        </SelectTrigger>
                        <SelectContent>
                          {repartidores.map((r) => (
                            <SelectItem key={r.id} value={String(r.id)}>{r.username}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    {/* Nota cierre when advancing to completado */}
                    {next === 'completado' && (
                      <Select value={notaCierre} onValueChange={setNotaCierre}>
                        <SelectTrigger className="w-44">
                          <SelectValue placeholder="Nota de cierre…" />
                        </SelectTrigger>
                        <SelectContent>
                          {NOTA_CIERRE_OPTIONS.map((n) => (
                            <SelectItem key={n} value={n}>{n}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    {next && (
                      <Button
                        size="sm"
                        onClick={() => advanceStatus(order)}
                        disabled={loadingId === order.id}
                      >
                        → {ORDER_STATUS_LABELS[next]}
                      </Button>
                    )}
                  </div>
                </CardContent>
              )}

              {order.nota_cierre && (
                <CardContent className="pt-0">
                  <p className="text-xs text-muted-foreground">Cierre: {order.nota_cierre}</p>
                </CardContent>
              )}
            </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
