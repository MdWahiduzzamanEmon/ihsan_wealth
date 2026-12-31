"use client";

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { isAuthRetryableFetchError, type SupabaseClient } from "@supabase/supabase-js";
import type { User, Session } from "@supabase/supabase-js";
import { clearPrivateData } from "@/lib/private-data";
import { hasGuestData, syncDays } from "@/lib/daily-report-sync";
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

/** Who was last signed in here, for when there is no internet to renew the sign-in with. */
const LAST_USER = "auth-last-user";
const lastUser = (): User | null => {
  try {
    return JSON.parse(localStorage.getItem(LAST_USER) ?? "null");
  } catch {
    return null;
  }
};
const rememberUser = (user: User | null) => {
  try {
    if (user) localStorage.setItem(LAST_USER, JSON.stringify(user));
    else localStorage.removeItem(LAST_USER);
  } catch {}
};

const samePerson = (a: User | null, b: User | null) => a?.id === b?.id && a?.updated_at === b?.updated_at;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [signOutFailed, setSignOutFailed] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      setSession(session);
      // An expired sign-in cannot be renewed offline; the person is still who they were.
      setUser(session?.user ?? (error && isAuthRetryableFetchError(error) ? lastUser() : null));
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // The first answer, and whether a missing one is only for lack of internet, is read above.
      if (event === "INITIAL_SESSION" && !session) return;
      setSession(session);
      // Supabase repeats SIGNED_IN on every return to the tab; a new object would reload every list.
      const next = session?.user ?? null;
      if (next || event === "SIGNED_OUT") rememberUser(next);
      setUser((previous) => (samePerson(previous, next) ? previous : next));
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  // What was written before signing in moves over at once, not only when its page is next opened.
  const userId = user?.id;
  useEffect(() => {
    if (userId && hasGuestData()) void syncDays(supabase, userId).catch(() => {});
  }, [userId, supabase]);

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
