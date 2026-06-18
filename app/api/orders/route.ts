import { NextRequest, NextResponse } from 'next/server';
import { getOrders, createOrder } from '@/lib/db';
import { requireSession, requireRole } from '@/lib/auth';
import type { OrderStatus } from '@/types';

export async function GET(request: NextRequest) {
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') as OrderStatus | null;

  let orders;
  if (session.role === 'usuario') {
    orders = await getOrders({ userId: session.id, status: status ?? undefined });
  } else if (session.role === 'repartidor') {
    orders = await getOrders({ repartidorId: session.id, status: status ?? undefined });
  } else {
    orders = await getOrders({ status: status ?? undefined });
  }

  return NextResponse.json({ data: orders });
}

export async function POST(request: NextRequest) {
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { cart, user_id } = body;
    if (!cart || Object.keys(cart).length === 0) {
      return NextResponse.json({ error: 'El carrito está vacío.' }, { status: 400 });
    }

    // Admin/facturador can create orders on behalf of another user
    const targetUserId = (session.role === 'admin' || session.role === 'facturador') && user_id
      ? Number(user_id)
      : session.id;

    const result = await createOrder(targetUserId, cart);
    if (!result.ok) return NextResponse.json({ error: result.message }, { status: 400 });
    return NextResponse.json({ message: result.message, orderId: result.orderId }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/orders]', err);
    return NextResponse.json({ error: 'Error interno.' }, { status: 500 });
  }
}
