"use client";

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { User, Session } from "@supabase/supabase-js";
import { clearPrivateData } from "@/lib/private-data";
import { syncDays } from "@/lib/daily-report-sync";
import { SignOutFailed } from "@/components/auth/sign-out-failed";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, name?: string) => Promise<{ error: string | null; confirmed: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
  supabase: SupabaseClient;
}

const AuthContext = createContext<AuthContextType | null>(null);

const samePerson = (a: User | null, b: User | null) => a?.id === b?.id && a?.updated_at === b?.updated_at;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [signOutFailed, setSignOutFailed] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      // Supabase repeats SIGNED_IN on every return to the tab; a new object would reload every list.
      const next = session?.user ?? null;
      setUser((previous) => (samePerson(previous, next) ? previous : next));
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const signUp = useCallback(async (email: string, password: string, name?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return { error: error.message, confirmed: false };
    const confirmed = !!data.session;
    return { error: null, confirmed };
  }, [supabase]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  }, [supabase]);

  const signOut = useCallback(async () => {
    setSignOutFailed(false);
    // Sent while still signed in. Guest days are left alone: they may be someone else's.
    const sent = user ? await syncDays(supabase, user.id, false).catch(() => ({ failed: true })) : null;
    const { error } = await supabase.auth.signOut();
    // Still signed in (no connection, say): nothing is taken away, and the person is told.
    if (error) return setSignOutFailed(true);
    if (user) clearPrivateData(user.id, !sent?.failed);
    // A fresh page, so that nothing held in memory (a chat, a count) outlives the person.
    window.location.assign("/");
  }, [supabase, user]);

  return (
    <AuthContext.Provider value={{
      user,
      session,
      loading,
      signUp,
      signIn,
      signOut,
      isAuthenticated: !!user,
      supabase,
    }}>
      {children}
      {signOutFailed && <SignOutFailed onClose={() => setSignOutFailed(false)} />}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
