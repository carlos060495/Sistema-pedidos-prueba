import { NextRequest, NextResponse } from 'next/server';
import { updateOrderStatus, assignRepartidor, cancelOrder } from '@/lib/db';
import { requireSession } from '@/lib/auth';
import type { OrderStatus } from '@/types';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 401 });
  }

  const { id } = await params;
  const orderId = Number(id);
  const body = await request.json();
  const { action, status, nota_cierre, repartidor_id } = body;

  if (action === 'assign') {
    if (!['admin', 'facturador'].includes(session.role)) {
      return NextResponse.json({ error: 'Sin permiso.' }, { status: 403 });
    }
    const result = await assignRepartidor(orderId, Number(repartidor_id));
    if (!result.ok) return NextResponse.json({ error: result.message }, { status: 400 });
    return NextResponse.json({ message: result.message });
  }

  if (action === 'cancel') {
    if (session.role !== 'usuario') {
      return NextResponse.json({ error: 'Sin permiso.' }, { status: 403 });
    }
    const result = await cancelOrder(orderId, session.id);
    if (!result.ok) return NextResponse.json({ error: result.message }, { status: 400 });
    return NextResponse.json({ message: result.message });
  }

  // Default: status transition
  const result = await updateOrderStatus(
    orderId,
    status as OrderStatus,
    session.role,
    nota_cierre
  );
  if (!result.ok) return NextResponse.json({ error: result.message }, { status: 400 });
  return NextResponse.json({ message: result.message });
}
