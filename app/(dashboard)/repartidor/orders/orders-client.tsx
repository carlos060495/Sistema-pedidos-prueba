'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, formatDate, NOTA_CIERRE_OPTIONS } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import type { Order, OrderStatus } from '@/types';

interface Props { orders: Order[] }

export function RepartidorOrdersClient({ orders: initial }: Props) {
  const { toast } = useToast();
  const [orders, setOrders] = useState(initial);
  const [notaCierre, setNotaCierre] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState<number | null>(null);

  async function completeOrder(orderId: number) {
    const nota = notaCierre[orderId];
    if (!nota) {
      toast({ title: 'Error', description: 'Selecciona la nota de cierre.', variant: 'destructive' });
      return;
    }
    setLoading(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completado', nota_cierre: nota }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: '¡Entrega completada!', description: data.message });
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: 'completado' as OrderStatus } : o));
    } finally {
      setLoading(null);
    }
  }

  const active = orders.filter((o) => o.status === 'en reparto');
  const done = orders.filter((o) => o.status === 'completado');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mis Entregas</h1>
        <p className="text-muted-foreground">{active.length} pendientes · {done.length} completadas</p>
      </div>

      {active.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-semibold text-base flex items-center gap-2">
            <Truck className="h-4 w-4 text-purple-600" /> En Reparto
          </h2>
          <motion.div className="space-y-4" variants={staggerContainer} initial="hidden" animate="show">
          {active.map((order) => (
            <motion.div key={order.id} variants={fadeInUp}>
            <Card className="border-purple-200 transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">Pedido #{order.id}</CardTitle>
                    <p className="text-sm text-muted-foreground">{order.username} · {formatDate(order.fecha)}</p>
                  </div>
                  <span className="font-semibold">{formatCurrency(order.total_pedido)}</span>
                </div>
              </CardHeader>
              {(order.items ?? []).length > 0 && (
                <CardContent className="pt-0 pb-3">
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {(order.items ?? []).map((item) => (
                      <li key={item.id}>{item.descripcion} × {item.cantidad}</li>
                    ))}
                  </ul>
                </CardContent>
              )}
              <CardContent className="pt-0">
                <div className="flex gap-2">
                  <Select
                    value={notaCierre[order.id] ?? ''}
                    onValueChange={(v) => setNotaCierre((p) => ({ ...p, [order.id]: v }))}
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue placeholder="Nota de cierre…" />
                    </SelectTrigger>
                    <SelectContent>
                      {NOTA_CIERRE_OPTIONS.map((n) => (
                        <SelectItem key={n} value={n}>{n}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    onClick={() => completeOrder(order.id)}
                    disabled={loading === order.id}
                  >
                    ✓ Completar Entrega
                  </Button>
                </div>
              </CardContent>
            </Card>
            </motion.div>
          ))}
          </motion.div>
        </div>
      )}

      {done.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold text-base text-muted-foreground">Completadas</h2>
          <motion.div className="space-y-3" variants={staggerContainer} initial="hidden" animate="show">
          {done.map((order) => (
            <motion.div key={order.id} variants={fadeInUp}>
            <Card className="opacity-70">
              <CardContent className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Pedido #{order.id} — {order.username}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(order.fecha)} · {order.nota_cierre}</p>
                </div>
                <span className="text-sm font-medium">{formatCurrency(order.total_pedido)}</span>
              </CardContent>
            </Card>
            </motion.div>
          ))}
          </motion.div>
        </div>
      )}

      {orders.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No tienes entregas asignadas.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
