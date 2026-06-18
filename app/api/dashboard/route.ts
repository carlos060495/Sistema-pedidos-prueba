import { NextResponse } from 'next/server';
import { getFinancialSummary, getDailyFinancials, getPendingCount, getLowStockProducts, getOutOfStockProducts } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function GET() {
  try {
    await requireRole('admin');
  } catch {
    return NextResponse.json({ error: 'Sin autorización.' }, { status: 403 });
  }

  const [summary, daily, pendingCount, lowStock, outOfStock] = await Promise.all([
    getFinancialSummary(),
    getDailyFinancials(),
    getPendingCount(),
    getLowStockProducts(),
    getOutOfStockProducts(),
  ]);

  return NextResponse.json({
    data: { summary, daily, pendingCount, lowStock, outOfStock },
  });
}
