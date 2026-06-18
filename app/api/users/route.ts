import { NextRequest, NextResponse } from 'next/server';
import { getAllUsers, createUser, getUsersByRole } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import type { Role } from '@/types';

export async function GET(request: NextRequest) {
  try {
    await requireRole('admin');
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const role = searchParams.get('role') as Role | null;

  const users = role ? await getUsersByRole(role) : await getAllUsers();
  return NextResponse.json({ data: users });
}

export async function POST(request: NextRequest) {
  try {
    await requireRole('admin');
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 403 });
  }

  try {
    const { username, password, role } = await request.json();
    if (!username || !password || !role) {
      return NextResponse.json({ error: 'Todos los campos son requeridos.' }, { status: 400 });
    }

    const result = await createUser(username, password, role as Role);
    if (!result.ok) return NextResponse.json({ error: result.message }, { status: 409 });
    return NextResponse.json({ message: result.message }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/users]', err);
    return NextResponse.json({ error: 'Error interno.' }, { status: 500 });
  }
}
