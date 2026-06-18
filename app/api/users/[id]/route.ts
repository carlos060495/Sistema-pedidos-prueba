import { NextRequest, NextResponse } from 'next/server';
import { getUserById, updateUser } from '@/lib/db';
import { requireSession } from '@/lib/auth';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 401 });
  }

  const { id } = await params;
  // Users can only see their own profile; admins can see anyone
  if (session.role !== 'admin' && session.id !== Number(id)) {
    return NextResponse.json({ error: 'Sin permiso.' }, { status: 403 });
  }

  const user = await getUserById(Number(id));
  if (!user) return NextResponse.json({ error: 'No encontrado.' }, { status: 404 });

  const { password: _, ...safe } = user as any;
  return NextResponse.json({ data: safe });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 401 });
  }

  const { id } = await params;
  if (session.role !== 'admin' && session.id !== Number(id)) {
    return NextResponse.json({ error: 'Sin permiso.' }, { status: 403 });
  }

  const body = await request.json();
  // Non-admins cannot change role or activo
  if (session.role !== 'admin') {
    delete body.role;
    delete body.activo;
    delete body.password;
  }

  const result = await updateUser(Number(id), body);
  if (!result.ok) return NextResponse.json({ error: result.message }, { status: 400 });
  return NextResponse.json({ message: result.message });
}
