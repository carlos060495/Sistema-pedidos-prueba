import { requireRole } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getFinancialSummary, getDailyFinancials, getPendingCount, getLowStockProducts, getOutOfStockProducts } from '@/lib/db';
import { DashboardClient } from './dashboard-client';

export default async function AdminDashboardPage() {
  try {
    await requireRole('admin');
  } catch {
    redirect('/login');
  }

  const [summary, daily, pendingCount, lowStock, outOfStock] = await Promise.all([
    getFinancialSummary(),
    getDailyFinancials(),
    getPendingCount(),
    getLowStockProducts(),
    getOutOfStockProducts(),
  ]);

  return (
    <DashboardClient
      summary={summary}
      daily={daily}
      pendingCount={pendingCount}
      lowStock={lowStock}
      outOfStock={outOfStock}
    />
  );
}
