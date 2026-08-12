import { createClient } from '../supabase/server';
import { UserRole } from '../types';

export interface UserSession {
  userId: string;
  email: string;
  role: UserRole;
  displayName: string;
}

export async function requireAuth(): Promise<UserSession> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const isMock = !supabaseUrl.startsWith('https://') || supabaseUrl.includes('mock.supabase.co');

  if (isMock) {
    // In local demo / mock mode, return default Admin session
    return {
      userId: 'admin-usr-001',
      email: 'admin@palgharkhabar.com',
      role: 'admin',
      displayName: 'Palghar Admin',
    };
  }

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error('Unauthorized: Valid session required.');
  }

  // Fetch user role from profiles table
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, display_name')
    .eq('id', user.id)
    .single();

  const role: UserRole = profile?.role || 'author';

  return {
    userId: user.id,
    email: user.email || 'user@palgharkhabar.com',
    role,
    displayName: profile?.display_name || user.email || 'User',
  };
}

export async function requireRole(allowedRoles: UserRole[]): Promise<UserSession> {
  const session = await requireAuth();
  if (!allowedRoles.includes(session.role)) {
    throw new Error(`Forbidden: Access requires one of the following roles: [${allowedRoles.join(', ')}]`);
  }
  return session;
}

export async function requireAdmin(): Promise<UserSession> {
  return requireRole(['admin']);
}

export async function requireEditor(): Promise<UserSession> {
  return requireRole(['admin', 'editor']);
}
