
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShoppingCart, Plus, Minus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProductImage } from '@/components/products/product-image';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import type { Product, User, Cart, CartItem } from '@/types';

interface Props {
  products: Product[];
  usuarios: User[];
}

export function CreateOrderClient({ products, usuarios }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [cart, setCart] = useState<Cart>({});
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [placing, setPlacing] = useState(false);

  const filtered = products.filter((p) =>
    p.descripcion.toLowerCase().includes(search.toLowerCase())
  );

  const cartEntries = Object.values(cart);
  const cartTotal = cartEntries.reduce((sum, item) => {
    const cajas = (item.cantidad_cajas ?? 0) * (item.unidades_por_caja ?? item.kgs_por_caja ?? 1) * item.precio_venta;
    const unidades = (item.cantidad_unidades ?? 0) * item.precio_venta;
    const kg = (item.cantidad_kg ?? 0) * item.precio_venta;
    return sum + cajas + unidades + kg;
  }, 0);

  function addToCart(product: Product, type: 'caja' | 'unidad' | 'kg', qty = 1) {
    setCart((prev) => {
      const existing = prev[product.id];
      const base: CartItem = existing ?? {
        product_id: product.id,
        descripcion: product.descripcion,
        precio_venta: product.precio_venta,
        tipo_medida: product.tipo_medida,
        unidades_por_caja: product.unidades_por_caja,
        kgs_por_caja: product.kgs_por_caja,
        cantidad_kg: 0,
        cantidad_unidades: 0,
        cantidad_cajas: 0,
      };
      const updated = { ...base };
      if (type === 'caja') updated.cantidad_cajas = Math.max(0, (updated.cantidad_cajas ?? 0) + qty);
      else if (type === 'unidad') updated.cantidad_unidades = Math.max(0, (updated.cantidad_unidades ?? 0) + qty);
      else updated.cantidad_kg = Math.max(0, (updated.cantidad_kg ?? 0) + qty);

      const isEmpty = updated.cantidad_cajas === 0 && updated.cantidad_unidades === 0 && updated.cantidad_kg === 0;
      if (isEmpty) {
        const { [product.id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [product.id]: updated };
    });
  }

  function removeFromCart(productId: number) {
    setCart((prev) => {
      const { [productId]: _, ...rest } = prev;
      return rest;
    });
  }

  function getQty(productId: number, type: 'caja' | 'unidad' | 'kg') {
    const item = cart[productId];
    if (!item) return 0;
    return type === 'caja' ? (item.cantidad_cajas ?? 0) : type === 'unidad' ? (item.cantidad_unidades ?? 0) : (item.cantidad_kg ?? 0);
  }

  async function placeOrder() {
    if (Object.keys(cart).length === 0) {
      toast({ title: 'Carrito vacío', description: 'Agrega al menos un producto.', variant: 'destructive' });
      return;
    }
    setPlacing(true);
    try {
      const body: { cart: Cart; user_id?: number } = { cart };
      if (selectedUserId) body.user_id = Number(selectedUserId);

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: '¡Pedido creado!', description: data.message });
      setCart({});
      setSelectedUserId('');
      router.push('/admin/orders');
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Crear Pedido</h1>
        <p className="text-muted-foreground">Crea un pedido en nombre de un usuario</p>
      </div>

      {/* User selector */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Cliente (opcional)</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedUserId} onValueChange={setSelectedUserId}>
            <SelectTrigger className="max-w-sm">
              <SelectValue placeholder="Pedido propio / seleccionar usuario…" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Pedido del administrador</SelectItem>
              {usuarios.map((u) => (
                <SelectItem key={u.id} value={String(u.id)}>{u.username}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Product list */}
        <div className="lg:col-span-2 space-y-4">
          <Input
            placeholder="Buscar productos…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <motion.div
            className="grid gap-3 md:grid-cols-2"
            variants={staggerContainer}
            initial="hidden"
            animate="show"
          >
            {filtered.map((product) => (
              <motion.div key={product.id} variants={fadeInUp}>
              <Card className="flex flex-col transition-shadow hover:shadow-md">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <ProductImage
                      src={product.imagen_url}
                      alt={product.descripcion}
                      className="h-9 w-9"
                      iconClassName="h-4 w-4"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-tight truncate">{product.descripcion}</p>
                      <p className="text-sm font-bold text-primary mt-0.5">{formatCurrency(product.precio_venta)}</p>
                    </div>
                  </div>

                  {(product.tipo_medida === 'unidad' || product.tipo_medida === 'kg_caja') && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        Cajas {product.unidades_por_caja ? `(${product.unidades_por_caja} uds)` : product.kgs_por_caja ? `(${product.kgs_por_caja}kg)` : ''}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => addToCart(product, 'caja', -1)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-5 text-center text-sm font-medium">{getQty(product.id, 'caja')}</span>
                        <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => addToCart(product, 'caja', 1)}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {product.tipo_medida === 'unidad' && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Unidades sueltas</span>
                      <div className="flex items-center gap-1.5">
                        <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => addToCart(product, 'unidad', -1)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-5 text-center text-sm font-medium">{getQty(product.id, 'unidad')}</span>
                        <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => addToCart(product, 'unidad', 1)}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {(product.tipo_medida === 'kg' || product.tipo_medida === 'kg_caja') && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Kg sueltos</span>
                      <div className="flex items-center gap-1.5">
                        <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => addToCart(product, 'kg', -1)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-5 text-center text-sm font-medium">{getQty(product.id, 'kg')}</span>
                        <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => addToCart(product, 'kg', 1)}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Cart summary */}
        <div className="space-y-4">
          <Card className="sticky top-4">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShoppingCart className="h-4 w-4" />
                Pedido ({cartEntries.length} productos)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {cartEntries.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Sin productos aún</p>
              ) : (
                <>
                  <div className="space-y-2">
                    {cartEntries.map((item) => (
                      <div key={item.product_id} className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{item.descripcion}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.cantidad_cajas > 0 && `${item.cantidad_cajas} caja(s) `}
                            {item.cantidad_unidades > 0 && `${item.cantidad_unidades} ud(s) `}
                            {item.cantidad_kg > 0 && `${item.cantidad_kg} kg`}
                          </p>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFromCart(item.product_id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-3">
                    <div className="flex justify-between font-semibold">
                      <span>Total estimado</span>
                      <span>{formatCurrency(cartTotal)}</span>
                    </div>
                  </div>

                  <Button className="w-full" onClick={placeOrder} disabled={placing}>
                    {placing ? 'Creando…' : 'Crear Pedido'}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
