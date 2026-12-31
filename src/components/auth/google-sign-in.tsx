"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { GOOGLE_TEXTS } from "@/lib/auth-texts";
import type { TransLang } from "@/lib/islamic-content";

/** Whether Google is switched on in Supabase, asked once per visit. */
let googleEnabled: Promise<boolean> | null = null;
function isGoogleEnabled() {
  googleEnabled ??= fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
  })
    .then((res) => res.json())
    .then((settings) => settings?.external?.google === true)
    .catch(() => {
      googleEnabled = null;
      return false;
    });
  return googleEnabled;
}

/** "Continue with Google"; shows itself only once Google is switched on, with no build. */
export function GoogleSignIn({ lang }: { lang: TransLang }) {
  const { supabase } = useAuth();
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState("");
  const t = GOOGLE_TEXTS[lang];

  useEffect(() => {
    isGoogleEnabled().then(setEnabled);
  }, []);

  if (!enabled) return null;

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) setError(error.message);
  };

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {t.or}
        <span className="h-px flex-1 bg-border" />
      </div>
      <Button type="button" variant="outline" className="w-full gap-2" onClick={signIn}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
          <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51Z" />
        </svg>
        {t.button}
      </Button>
      {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}
    </div>
  );
}
