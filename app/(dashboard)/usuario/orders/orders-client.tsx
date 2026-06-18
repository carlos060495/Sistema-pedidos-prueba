'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/utils';
import type { Order, OrderStatus } from '@/types';

interface Props { orders: Order[] }

export function UserOrdersClient({ orders: initial }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [orders, setOrders] = useState(initial);

  async function cancelOrder(orderId: number) {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cancel' }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: 'Error', description: data.error, variant: 'destructive' });
      return;
    }
    toast({ title: 'Cancelado', description: data.message });
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mis Pedidos</h1>
        <p className="text-muted-foreground">{orders.length} pedidos</p>
      </div>

      {orders.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No tienes pedidos aún.
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-base">Pedido #{order.id}</CardTitle>
                  <p className="text-sm text-muted-foreground">{formatDate(order.fecha)}</p>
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
                      {item.descripcion} × {item.cantidad} — {formatCurrency(item.subtotal ?? 0)}
                    </li>
                  ))}
                </ul>
              </CardContent>
            )}
            {order.status === 'pendiente' && (
              <CardContent className="pt-0">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => cancelOrder(order.id)}
                >
                  Cancelar Pedido
                </Button>
              </CardContent>
            )}
            {order.nota_cierre && (
              <CardContent className="pt-0">
                <p className="text-xs text-muted-foreground">Pago: {order.nota_cierre}</p>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
