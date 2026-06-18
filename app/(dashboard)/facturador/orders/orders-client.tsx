'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, formatDate } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import type { Order, User, Product, OrderStatus } from '@/types';

interface Props {
  orders: Order[];
  repartidores: User[];
  lowStock: Product[];
  outOfStock: Product[];
}

export function FacturadorOrdersClient({ orders: initial, repartidores, lowStock, outOfStock }: Props) {
  const { toast } = useToast();
  const [orders, setOrders] = useState(initial);
  const [loading, setLoading] = useState<number | null>(null);

  const pendientes = orders.filter((o) => o.status === 'pendiente');
  const preparando = orders.filter((o) => o.status === 'preparando');

  async function advanceToPreparing(orderId: number) {
    setLoading(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'preparando' }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: 'Actualizado', description: data.message });
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: 'preparando' as OrderStatus } : o));
    } finally {
      setLoading(null);
    }
  }

  async function assignRepartidor(orderId: number, repartidorId: number) {
    setLoading(orderId);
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
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: 'en reparto' as OrderStatus } : o));
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gestión de Pedidos</h1>
        <p className="text-muted-foreground">{pendientes.length} pendientes · {preparando.length} en preparación</p>
      </div>

      {/* Stock alerts */}
      {(outOfStock.length + lowStock.length) > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-yellow-800">
              <AlertTriangle className="h-4 w-4" />
              <span className="font-medium">
                {outOfStock.length} sin stock · {lowStock.length} stock bajo
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending orders */}
      {pendientes.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold">Pendientes de preparar</h2>
          <motion.div className="space-y-3" variants={staggerContainer} initial="hidden" animate="show">
          {pendientes.map((order) => (
            <motion.div key={order.id} variants={fadeInUp}>
            <Card className="transition-shadow hover:shadow-md">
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
                <Button size="sm" onClick={() => advanceToPreparing(order.id)} disabled={loading === order.id}>
                  → Preparando
                </Button>
              </CardContent>
            </Card>
            </motion.div>
          ))}
          </motion.div>
        </div>
      )}

      {/* Preparing orders - assign repartidor */}
      {preparando.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold">En preparación — asignar repartidor</h2>
          <motion.div className="space-y-3" variants={staggerContainer} initial="hidden" animate="show">
          {preparando.map((order) => (
            <motion.div key={order.id} variants={fadeInUp}>
            <Card className="border-blue-200 transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">Pedido #{order.id}</CardTitle>
                    <p className="text-sm text-muted-foreground">{order.username} · {formatDate(order.fecha)}</p>
                  </div>
                  <span className="font-semibold">{formatCurrency(order.total_pedido)}</span>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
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
              </CardContent>
            </Card>
            </motion.div>
          ))}
          </motion.div>
        </div>
      )}
    </div>
  );
}
