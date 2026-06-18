'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ProductImage } from '@/components/products/product-image';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import type { Product, TipoMedida } from '@/types';

interface Props { products: Product[] }

const emptyForm = {
  descripcion: '', precio_venta: '', precio_costo: '', imagen_url: '', stock: '0', stock_minimo: '5',
  tipo_medida: 'unidad' as TipoMedida, unidades_por_caja: '', stock_unidades: '0',
  kgs_por_caja: '', stock_kg: '0',
};

export function ProductsClient({ products: initial }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [products, setProducts] = useState(initial);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  const filtered = products.filter((p) =>
    p.descripcion.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      descripcion: p.descripcion,
      precio_venta: String(p.precio_venta),
      precio_costo: String(p.precio_costo),
      imagen_url: p.imagen_url ?? '',
      stock: String(p.stock),
      stock_minimo: String(p.stock_minimo),
      tipo_medida: p.tipo_medida,
      unidades_por_caja: p.unidades_por_caja ? String(p.unidades_por_caja) : '',
      stock_unidades: String(p.stock_unidades),
      kgs_por_caja: p.kgs_por_caja ? String(p.kgs_por_caja) : '',
      stock_kg: String(p.stock_kg),
    });
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        precio_venta: Number(form.precio_venta),
        precio_costo: Number(form.precio_costo),
        imagen_url: form.imagen_url.trim() || null,
        stock: Number(form.stock),
        stock_minimo: Number(form.stock_minimo),
        unidades_por_caja: form.unidades_por_caja ? Number(form.unidades_por_caja) : null,
        stock_unidades: Number(form.stock_unidades),
        kgs_por_caja: form.kgs_por_caja ? Number(form.kgs_por_caja) : null,
        stock_kg: Number(form.stock_kg),
      };

      const url = editing ? `/api/products/${editing.id}` : '/api/products';
      const method = editing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: editing ? 'Actualizado' : 'Creado', description: data.message });
      setOpen(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(p: Product) {
    const res = await fetch(`/api/products/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo: !p.activo }),
    });
    if (res.ok) {
      setProducts((prev) => prev.map((x) => x.id === p.id ? { ...x, activo: !p.activo } : x));
    }
  }

  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [k]: e.target.value }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Productos</h1>
          <p className="text-muted-foreground">{products.length} productos</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate} className="gap-2">
              <Plus className="h-4 w-4" /> Nuevo Producto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? 'Editar Producto' : 'Nuevo Producto'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Input value={form.descripcion} onChange={f('descripcion')} required />
              </div>
              <div className="space-y-2">
                <Label>URL de Imagen</Label>
                <Input value={form.imagen_url} onChange={f('imagen_url')} placeholder="https://…" />
                {form.imagen_url && (
                  <ProductImage src={form.imagen_url} alt={form.descripcion || 'Vista previa'} className="h-24 w-24" iconClassName="h-8 w-8" />
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Precio Venta</Label>
                  <Input type="number" step="0.01" value={form.precio_venta} onChange={f('precio_venta')} required />
                </div>
                <div className="space-y-2">
                  <Label>Precio Costo</Label>
                  <Input type="number" step="0.01" value={form.precio_costo} onChange={f('precio_costo')} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Tipo de Medida</Label>
                <Select value={form.tipo_medida} onValueChange={(v) => setForm((p) => ({ ...p, tipo_medida: v as TipoMedida }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unidad">Unidad (cajas + unidades sueltas)</SelectItem>
                    <SelectItem value="kg">Kilogramos</SelectItem>
                    <SelectItem value="kg_caja">Kg por Caja</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Stock (cajas)</Label>
                  <Input type="number" value={form.stock} onChange={f('stock')} />
                </div>
                <div className="space-y-2">
                  <Label>Stock Mínimo</Label>
                  <Input type="number" value={form.stock_minimo} onChange={f('stock_minimo')} />
                </div>
              </div>
              {form.tipo_medida === 'unidad' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Unidades por Caja</Label>
                    <Input type="number" value={form.unidades_por_caja} onChange={f('unidades_por_caja')} />
                  </div>
                  <div className="space-y-2">
                    <Label>Stock Unidades Sueltas</Label>
                    <Input type="number" value={form.stock_unidades} onChange={f('stock_unidades')} />
                  </div>
                </div>
              )}
              {form.tipo_medida === 'kg_caja' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Kg por Caja</Label>
                    <Input type="number" step="0.1" value={form.kgs_por_caja} onChange={f('kgs_por_caja')} />
                  </div>
                  <div className="space-y-2">
                    <Label>Stock Kg Sueltos</Label>
                    <Input type="number" step="0.1" value={form.stock_kg} onChange={f('stock_kg')} />
                  </div>
                </div>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {editing ? 'Guardar Cambios' : 'Crear Producto'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Input
        placeholder="Buscar productos…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      <motion.div
        className="grid gap-3 md:grid-cols-2 lg:grid-cols-3"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        {filtered.map((p) => (
          <motion.div key={p.id} variants={fadeInUp}>
          <Card className={!p.activo ? 'opacity-60' : 'transition-shadow hover:shadow-md'}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <ProductImage src={p.imagen_url} alt={p.descripcion} className="h-8 w-8" iconClassName="h-4 w-4" />
                  <div>
                    <CardTitle className="text-sm">{p.descripcion}</CardTitle>
                    <p className="text-xs text-muted-foreground">{p.tipo_medida}</p>
                  </div>
                </div>
                <Badge variant={p.activo ? 'default' : 'secondary'} className="text-xs">
                  {p.activo ? 'Activo' : 'Inactivo'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="font-medium">{formatCurrency(p.precio_venta)}</span>
                <span className="text-muted-foreground">
                  Stock: {p.stock} {p.tipo_medida === 'unidad' ? `cajas + ${p.stock_unidades} uds` : p.tipo_medida === 'kg_caja' ? `cajas + ${p.stock_kg}kg` : 'kg'}
                </span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1 gap-1" onClick={() => openEdit(p)}>
                  <Pencil className="h-3 w-3" /> Editar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => toggleActive(p)}>
                  {p.activo ? 'Desactivar' : 'Activar'}
                </Button>
              </div>
            </CardContent>
          </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
