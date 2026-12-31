"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { AuthError } from "@/components/auth/auth-fields";
import { GoogleMark } from "@/components/auth/google-mark";
import { authErrorText, GOOGLE_TEXTS } from "@/lib/auth-texts";
import type { TransLang } from "@/lib/islamic-content";

/** "Continue with Google", then the "or" that leads on to the email form. */
export function GoogleSignIn({ lang, busy = false }: { lang: TransLang; busy?: boolean }) {
  const { supabase } = useAuth();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");
  const t = GOOGLE_TEXTS[lang];
  const waiting = busy || leaving;

  // Coming back with the Back button restores the page as it was left: not waiting any more.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => e.persisted && setLeaving(false);
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);

  const signIn = async () => {
    setLeaving(true);
    setError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      // The sign-in page reads the answer, so a failure is said instead of lost.
      options: { redirectTo: `${window.location.origin}/auth/login` },
    });
    if (error) {
      setError(authErrorText(error.message, lang));
      setLeaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Button type="button" variant="outline" className="h-11 w-full gap-2.5 text-sm font-semibold" onClick={signIn} disabled={waiting} aria-busy={waiting}>
        {waiting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <GoogleMark className="h-5 w-5" />
        )}
        {t.button}
      </Button>
      <AuthError>{error}</AuthError>
      <div className="flex items-center gap-3 text-xs text-gray-600">
        <span className="h-px flex-1 bg-border" />
        {t.or}
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
