import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== 'admin') {
    redirect('/unauthorized');
  }
  return session;
}

export async function requireVendor() {
  const session = await auth();
  if (session?.user?.role !== 'vendor' && session?.user?.role !== 'admin') {
    redirect('/unauthorized');
  }
  return session;
}

export async function requireAuth() {
  const session = await auth();
  if (!session) {
    redirect('/sign-in');
  }
  return session;
}
