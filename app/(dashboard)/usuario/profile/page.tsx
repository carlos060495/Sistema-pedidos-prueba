'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export default function UserProfilePage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [form, setForm] = useState({
    nombre: '', identificacion: '', telefono: '',
    direccion_facturacion: '', direccion_entrega: '',
  });

  useEffect(() => {
    // Fetch own profile
    fetch('/api/auth/me').then(r => r.json()).then(data => {
      if (data?.id) {
        setUserId(data.id);
        return fetch(`/api/users/${data.id}`);
      }
    }).then(r => r?.json()).then(data => {
      if (data?.data) {
        const u = data.data;
        setForm({
          nombre: u.nombre ?? '',
          identificacion: u.identificacion ?? '',
          telefono: u.telefono ?? '',
          direccion_facturacion: u.direccion_facturacion ?? '',
          direccion_entrega: u.direccion_entrega ?? '',
        });
      }
    }).catch(() => {});
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: '¡Guardado!', description: 'Perfil actualizado.' });
    } finally {
      setLoading(false);
    }
  }

  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [k]: e.target.value }));

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mi Perfil</h1>
        <p className="text-muted-foreground">Información personal y direcciones</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Información Personal</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label>Nombre Completo</Label>
              <Input value={form.nombre} onChange={f('nombre')} placeholder="Tu nombre" />
            </div>
            <div className="space-y-2">
              <Label>Identificación</Label>
              <Input value={form.identificacion} onChange={f('identificacion')} placeholder="Cédula o pasaporte" />
            </div>
            <div className="space-y-2">
              <Label>Teléfono</Label>
              <Input value={form.telefono} onChange={f('telefono')} placeholder="+506 8888-8888" />
            </div>
            <div className="space-y-2">
              <Label>Dirección de Facturación</Label>
              <Textarea value={form.direccion_facturacion} onChange={f('direccion_facturacion')} placeholder="Dirección de facturación" rows={2} />
            </div>
            <div className="space-y-2">
              <Label>Dirección de Entrega</Label>
              <Textarea value={form.direccion_entrega} onChange={f('direccion_entrega')} placeholder="Dirección de entrega" rows={2} />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              Guardar Cambios
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
