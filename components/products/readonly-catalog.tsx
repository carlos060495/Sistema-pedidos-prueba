'use client';

import { useState } from 'react';
import { Package } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import type { Product } from '@/types';

interface Props {
  products: Product[];
  title?: string;
}

export function ReadOnlyCatalog({ products, title = 'Catálogo' }: Props) {
  const [search, setSearch] = useState('');

  const filtered = products.filter((p) =>
    p.descripcion.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-muted-foreground">{products.length} productos</p>
      </div>

      <Input
        placeholder="Buscar…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => {
          const hasStock = p.stock > 0 || p.stock_unidades > 0 || p.stock_kg > 0;
          return (
            <Card key={p.id} className={!hasStock ? 'opacity-60' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Package className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-tight">{p.descripcion}</p>
                    <p className="text-lg font-bold text-primary mt-1">{formatCurrency(p.precio_venta)}</p>
                    <div className="mt-2 flex flex-wrap gap-1 text-xs text-muted-foreground">
                      <span>Cajas: {p.stock}</span>
                      {p.tipo_medida === 'unidad' && <span>· Uds: {p.stock_unidades}</span>}
                      {(p.tipo_medida === 'kg' || p.tipo_medida === 'kg_caja') && <span>· Kg: {p.stock_kg}</span>}
                    </div>
                  </div>
                  <Badge variant={hasStock ? 'outline' : 'destructive'} className="text-xs shrink-0">
                    {hasStock ? 'En stock' : 'Sin stock'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
