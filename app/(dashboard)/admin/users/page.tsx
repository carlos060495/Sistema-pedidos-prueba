import { requireRole } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getAllUsers } from '@/lib/db';
import { UsersClient } from './users-client';

export default async function AdminUsersPage() {
  try { await requireRole('admin'); } catch { redirect('/login'); }
  const users = await getAllUsers();
  return <UsersClient users={users} />;
}
