import { NextRequest, NextResponse } from 'next/server';
import { getProductById, updateProduct, deleteProduct } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductById(Number(id));
  if (!product) return NextResponse.json({ error: 'No encontrado.' }, { status: 404 });
  return NextResponse.json({ data: product });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole('admin');
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const result = await updateProduct(Number(id), body);
  if (!result.ok) return NextResponse.json({ error: result.message }, { status: 400 });
  return NextResponse.json({ message: result.message });
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole('admin');
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 403 });
  }

  const { id } = await params;
  const result = await deleteProduct(Number(id));
  if (!result.ok) return NextResponse.json({ error: result.message }, { status: 400 });
  return NextResponse.json({ message: result.message });
}
