import { reactive, readonly } from 'vue';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from './supabase';
import { loadAdminBookings, clearPrivateBookings } from './store';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isConfigured: boolean;
}

const state = reactive<AuthState>({
  user: null,
  session: null,
  isLoading: isSupabaseConfigured(),
  isConfigured: isSupabaseConfigured()
});

let authInitPromise: Promise<void> | null = null;
let authSubscriptionRegistered = false;

export const authState = readonly(state);

export async function initAuth(): Promise<void> {
  if (!supabase || !isSupabaseConfigured()) {
    state.isConfigured = false;
    state.isLoading = false;
    return;
  }

  state.isConfigured = true;

  if (authInitPromise) {
    return authInitPromise;
  }

  authInitPromise = (async () => {
    state.isLoading = true;
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.warn('Supabase session check notice:', error.message);
      }

      state.session = data?.session ?? null;
      state.user = data?.session?.user ?? null;

      if (state.session) {
        await loadAdminBookings();
      } else {
        clearPrivateBookings();
      }

      if (!authSubscriptionRegistered) {
        authSubscriptionRegistered = true;
        supabase.auth.onAuthStateChange(async (event, session) => {
          state.session = session;
          state.user = session?.user ?? null;
          state.isLoading = false;

          if (session && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION')) {
            await loadAdminBookings();
          } else if (!session || event === 'SIGNED_OUT') {
            clearPrivateBookings();
          }
        });
      }
    } catch (err) {
      console.error('Failed to initialize auth:', err);
      state.session = null;
      state.user = null;
    } finally {
      state.isLoading = false;
    }
  })();

  return authInitPromise;
}

export async function signInWithPassword(
  email: string,
  password: string
): Promise<{ error: string | null }> {
  if (!supabase || !isSupabaseConfigured()) {
    return { error: 'SUPABASE_NOT_CONFIGURED' };
  }

  const trimmedEmail = email.trim();
  if (!trimmedEmail || !password) {
    return { error: 'MISSING_CREDENTIALS' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: trimmedEmail,
    password
  });

  if (error) {
    return { error: error.message };
  }

  state.session = data.session;
  state.user = data.user;

  if (data.session) {
    await loadAdminBookings();
  }

  return { error: null };
}

export async function signOutAdmin(): Promise<void> {
  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Sign out notice:', err);
    }
  }
  state.session = null;
  state.user = null;
  clearPrivateBookings();
}
