import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export type AuthResult = { error: string | null; needsConfirm?: boolean };

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  configured: boolean;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Turn Supabase messages into short, plain sentences. */
function friendly(message: string): string {
  const text = message.toLowerCase();
  if (text.includes('invalid login credentials')) return 'Email or password is not correct.';
  if (text.includes('email not confirmed')) return 'Check your email and confirm the address first.';
  if (text.includes('already registered')) return 'This email already has an account. Sign in instead.';
  if (text.includes('at least 6 characters')) return 'Use at least 6 characters for the password.';
  if (text.includes('unable to validate email')) return 'That email address does not look right.';
  if (text.includes('rate limit') || text.includes('too many')) return 'Too many tries. Wait a minute and try again.';
  if (text.includes('network') || text.includes('fetch')) return 'No connection. Check your internet and try again.';
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Sign-in is not set up in this build.' };
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) return { error: friendly(error.message) };
    return { error: null, needsConfirm: !data.session };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Sign-in is not set up in this build.' };
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { error: friendly(error.message) };
    return { error: null };
  }, []);

  const signOut = useCallback(async (): Promise<AuthResult> => {
    if (!supabase) return { error: null };
    const { error } = await supabase.auth.signOut();
    if (!error) return { error: null };
    // The network may be down. Clear this device's session anyway.
    const { error: localError } = await supabase.auth.signOut({ scope: 'local' });
    return { error: localError ? friendly(error.message) : null };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      configured: Boolean(supabase),
      signUp,
      signIn,
      signOut,
    }),
    [session, loading, signUp, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
