'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProductImage } from '@/components/products/product-image';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import type { Product, Cart, CartItem } from '@/types';

interface Props { products: Product[] }

export function CatalogClient({ products }: Props) {
  const { toast } = useToast();
  const [cart, setCart] = useState<Cart>({});
  const [search, setSearch] = useState('');
  const [placing, setPlacing] = useState(false);

  const filtered = products.filter((p) =>
    p.descripcion.toLowerCase().includes(search.toLowerCase())
  );

  const cartCount = Object.values(cart).reduce((sum, item) => {
    return sum + item.cantidad_cajas + item.cantidad_unidades + item.cantidad_kg;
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

  function getQty(productId: number, type: 'caja' | 'unidad' | 'kg') {
    const item = cart[productId];
    if (!item) return 0;
    return type === 'caja' ? item.cantidad_cajas : type === 'unidad' ? item.cantidad_unidades : item.cantidad_kg;
  }

  async function placeOrder() {
    if (Object.keys(cart).length === 0) {
      toast({ title: 'Carrito vacío', description: 'Agrega productos antes de hacer el pedido.', variant: 'destructive' });
      return;
    }
    setPlacing(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: '¡Pedido realizado!', description: data.message });
      setCart({});
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Catálogo</h1>
          <p className="text-muted-foreground">{products.length} productos disponibles</p>
        </div>
        {cartCount > 0 && (
          <Button onClick={placeOrder} disabled={placing} className="gap-2">
            <ShoppingCart className="h-4 w-4" />
            Hacer Pedido ({cartCount})
          </Button>
        )}
      </div>

      <Input
        placeholder="Buscar productos…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      <motion.div
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        {filtered.map((product) => (
          <motion.div key={product.id} variants={fadeInUp}>
          <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-md">
            <ProductImage
              src={product.imagen_url}
              alt={product.descripcion}
              className="h-36 w-full rounded-none"
              iconClassName="h-10 w-10"
            />
            <CardHeader className="pb-3">
              <div>
                <CardTitle className="text-sm leading-tight">{product.descripcion}</CardTitle>
                <p className="mt-1 text-lg font-bold text-primary">{formatCurrency(product.precio_venta)}</p>
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
              {/* Cajas */}
              {(product.tipo_medida === 'unidad' || product.tipo_medida === 'kg_caja') && (
                <div className="flex items-center justify-between">
                  <span className="text-sm">
                    Caja
                    {product.tipo_medida === 'unidad' && product.unidades_por_caja && (
                      <span className="text-xs text-muted-foreground ml-1">({product.unidades_por_caja} uds)</span>
                    )}
                    {product.tipo_medida === 'kg_caja' && product.kgs_por_caja && (
                      <span className="text-xs text-muted-foreground ml-1">({product.kgs_por_caja}kg)</span>
                    )}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => addToCart(product, 'caja', -1)}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-6 text-center text-sm font-medium">{getQty(product.id, 'caja')}</span>
                    <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => addToCart(product, 'caja', 1)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Unidades sueltas */}
              {product.tipo_medida === 'unidad' && product.stock_unidades > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm">Unidades sueltas</span>
                  <div className="flex items-center gap-2">
                    <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => addToCart(product, 'unidad', -1)}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-6 text-center text-sm font-medium">{getQty(product.id, 'unidad')}</span>
                    <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => addToCart(product, 'unidad', 1)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Kg */}
              {(product.tipo_medida === 'kg' || product.tipo_medida === 'kg_caja') && (
                <div className="flex items-center justify-between">
                  <span className="text-sm">Kg sueltos</span>
                  <div className="flex items-center gap-2">
                    <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => addToCart(product, 'kg', -1)}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-6 text-center text-sm font-medium">{getQty(product.id, 'kg')}</span>
                    <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => addToCart(product, 'kg', 1)}>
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

      {filtered.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No se encontraron productos.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
