'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import type { User, Role } from '@/types';

interface Props { users: User[] }

const ROLE_COLORS: Record<Role, string> = {
  admin: 'bg-purple-100 text-purple-800',
  facturador: 'bg-blue-100 text-blue-800',
  repartidor: 'bg-green-100 text-green-800',
  usuario: 'bg-gray-100 text-gray-800',
};

export function UsersClient({ users: initial }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [users, setUsers] = useState(initial);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', role: 'usuario' as Role });
  const [loading, setLoading] = useState(false);

  const filtered = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: 'Usuario creado', description: data.message });
      setOpen(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(user: User) {
    await fetch(`/api/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo: !user.activo }),
    });
    setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, activo: !user.activo } : u));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Usuarios</h1>
          <p className="text-muted-foreground">{users.length} usuarios</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Nuevo Usuario</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Crear Usuario</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Usuario</Label>
                <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Contraseña</Label>
                <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
              </div>
              <div className="space-y-2">
                <Label>Rol</Label>
                <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as Role })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="facturador">Facturador</SelectItem>
                    <SelectItem value="repartidor">Repartidor</SelectItem>
                    <SelectItem value="usuario">Usuario</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>Crear Usuario</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Input placeholder="Buscar usuarios…" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />

      <motion.div
        className="grid gap-3 md:grid-cols-2 lg:grid-cols-3"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        {filtered.map((user) => (
          <motion.div key={user.id} variants={fadeInUp}>
          <Card className={!user.activo ? 'opacity-60' : 'transition-shadow hover:shadow-md'}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-medium uppercase text-white shadow-sm">
                  {user.username.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{user.username}</p>
                  {user.nombre && <p className="text-xs text-muted-foreground truncate">{user.nombre}</p>}
                </div>
                <Badge className={ROLE_COLORS[user.role]}>{user.role}</Badge>
              </div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="ghost" className="flex-1" onClick={() => toggleActive(user)}>
                  {user.activo ? 'Desactivar' : 'Activar'}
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
