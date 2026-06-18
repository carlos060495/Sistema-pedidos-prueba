import { NextRequest, NextResponse } from 'next/server';
import { getAllProducts, createProduct } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get('includeInactive') === 'true';
  const includeOutOfStock = searchParams.get('includeOutOfStock') === 'true';

  const products = await getAllProducts({ includeInactive, includeOutOfStock });
  return NextResponse.json({ data: products });
}

export async function POST(request: NextRequest) {
  try {
    await requireRole('admin');
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const result = await createProduct({
      descripcion: body.descripcion,
      precio_venta: Number(body.precio_venta),
      precio_costo: Number(body.precio_costo ?? 0),
      imagen_url: body.imagen_url ?? null,
      activo: true,
      stock: Number(body.stock ?? 0),
      stock_minimo: Number(body.stock_minimo ?? 5),
      stock_unidades: Number(body.stock_unidades ?? 0),
      stock_kg: Number(body.stock_kg ?? 0),
      tipo_medida: body.tipo_medida ?? 'unidad',
      unidades_por_caja: body.unidades_por_caja ? Number(body.unidades_por_caja) : undefined,
      kgs_por_caja: body.kgs_por_caja ? Number(body.kgs_por_caja) : undefined,
    });

    if (!result.ok) return NextResponse.json({ error: result.message }, { status: 400 });
    return NextResponse.json({ message: result.message, id: result.id }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/products]', err);
    return NextResponse.json({ error: 'Error interno.' }, { status: 500 });
  }
}
