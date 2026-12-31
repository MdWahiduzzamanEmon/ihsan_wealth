"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, Loader2, Mail } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_FORM_DATA, ZakatFormData } from "@/types/zakat";
import { getLangFromCountry } from "@/lib/islamic-content";
import { AUTH_UI_TEXTS, authErrorText, LOGIN_PAGE_TEXTS } from "@/lib/auth-texts";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthError, AuthField, PasswordField } from "@/components/auth/auth-fields";
import { GoogleSignIn } from "@/components/auth/google-sign-in";

const noChanges = () => () => {};
const readAddress = () => window.location.search + window.location.hash;
const serverAddress = () => "";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  /** Once the form has been used, what Google sent the visitor back with is old news. */
  const [tried, setTried] = useState(false);
  const address = useSyncExternalStore(noChanges, readAddress, serverAddress);
  const { signIn, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const lang = getLangFromCountry(formData.country);
  const t = LOGIN_PAGE_TEXTS[lang];

  // Anyone signed in, just now or already, has nothing to do here.
  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  const answer = new URLSearchParams(tried ? "" : address.replace("#", "&"));
  // An error from Google, or a code that left nobody signed in once the session settled.
  const refused = answer.has("error_description") || (answer.has("code") && !authLoading && !user);
  const returning = answer.has("code") && !refused;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setTried(true);
    setLoading(true);

    const { error } = await signIn(email, password);
    if (error) {
      setError(authErrorText(error, lang));
      setLoading(false);
    }
  };

  return (
    <AuthShell lang={lang} title={t.welcomeBack} subtitle={t.signInSubtitle}>
      <GoogleSignIn lang={lang} busy={returning} />

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <AuthField id="email" label={t.email} icon={Mail} type="email" autoComplete="email" placeholder={t.emailPlaceholder} value={email} onChange={(e) => setEmail(e.target.value)} required />
        <PasswordField id="password" label={t.password} showLabel={AUTH_UI_TEXTS[lang].showPassword} hideLabel={AUTH_UI_TEXTS[lang].hidePassword} autoComplete="current-password" placeholder={t.passwordPlaceholder} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />

        <AuthError>{error || (refused ? authErrorText("", lang) : "")}</AuthError>

        <Button type="submit" disabled={loading} className="h-11 w-full gap-2 bg-emerald-700 text-sm font-semibold hover:bg-emerald-800">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <LogIn className="h-4 w-4 rtl:rotate-180" aria-hidden />}
          {loading ? t.signingIn : t.signIn}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        {t.noAccount}{" "}
        <Link href="/auth/register" className="font-semibold text-emerald-700 underline-offset-4 hover:underline">{t.createOne}</Link>
      </p>
      <p className="mt-2 text-center">
        <Link href="/" className="inline-flex min-h-8 items-center text-xs text-gray-600 hover:text-emerald-800 hover:underline">{t.continueWithout}</Link>
      </p>
    </AuthShell>
  );
}
