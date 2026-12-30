import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface AdminUser {
  id: string;
  email: string;
}

/** `undefined` while the saved session is still being checked. */
export type AdminState = AdminUser | null | undefined;

export type LoginResult = 'ok' | 'invalid' | 'not_admin' | 'unavailable';

/**
 * Admin sign-in through Supabase Auth.
 *
 * The panel being visible is only a convenience: the database itself refuses
 * admin reads and writes unless the user is listed in public.admin_users.
 */
class AuthService {
  private current: AdminState = undefined;
  private listeners = new Set<(admin: AdminState) => void>();

  constructor() {
    if (!isSupabaseConfigured || !supabase) {
      this.current = null;
      return;
    }

    supabase.auth.onAuthStateChange((_event: string, session: any) => {
      if (!session?.user) {
        this.set(null);
        return;
      }
      if (this.current?.id === session.user.id) return;
      // Supabase calls must not run inside this callback, or the client deadlocks.
      const { id, email } = session.user;
      setTimeout(async () => {
        const isAdmin = await this.checkIsAdmin();
        this.set(isAdmin ? { id, email: email || '' } : null);
      }, 0);
    });
  }

  getCurrentAdmin(): AdminState {
    return this.current;
  }

  subscribe(callback: (admin: AdminState) => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private set(admin: AdminUser | null) {
    this.current = admin;
    this.listeners.forEach(listener => listener(admin));
  }

  /** Returns null when the check itself could not be made. */
  private async checkIsAdmin(): Promise<boolean | null> {
    const { data, error } = await supabase.rpc('is_admin');
    if (error) {
      console.error('authService.checkIsAdmin error:', error.message);
      return null;
    }
    return data === true;
  }

  async login(email: string, password: string): Promise<LoginResult> {
    if (!isSupabaseConfigured || !supabase) return 'unavailable';

    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) {
      return error?.status === 400 ? 'invalid' : 'unavailable';
    }

    const isAdmin = await this.checkIsAdmin();
    if (!isAdmin) {
      await this.logout();
      return isAdmin === false ? 'not_admin' : 'unavailable';
    }

    this.set({ id: data.user.id, email: data.user.email || '' });
    return 'ok';
  }

  async logout(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut({ scope: 'local' });
    }
    this.set(null);
  }
}

export const authService = new AuthService();
