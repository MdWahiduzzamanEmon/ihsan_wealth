"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, Loader2, Mail, User } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_FORM_DATA, ZakatFormData } from "@/types/zakat";
import { getLangFromCountry } from "@/lib/islamic-content";
import { AUTH_UI_TEXTS, authErrorText, REGISTER_PAGE_TEXTS } from "@/lib/auth-texts";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthError, AuthField, PasswordField } from "@/components/auth/auth-fields";
import { GoogleSignIn } from "@/components/auth/google-sign-in";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const lang = getLangFromCountry(formData.country);
  const t = REGISTER_PAGE_TEXTS[lang];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error, confirmed } = await signUp(email, password, name);
    if (error) {
      setError(authErrorText(error, lang));
      setLoading(false);
    } else if (confirmed) {
      // Email confirmation disabled — user is auto-logged in
      router.push("/");
    } else {
      // Email confirmation enabled — show check email message
      setSuccess(true);
      setLoading(false);
    }
  };

  if (success) {
    return (
      <AuthShell lang={lang} title={t.checkEmail} subtitle={t.verifyEmail}>
        <div role="status" className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-6 text-center">
          <Mail className="mx-auto h-10 w-10 text-emerald-700" aria-hidden />
          <p className="mt-3 text-sm text-gray-700">
            {t.confirmationSent} <strong className="break-all">{email}</strong>
          </p>
          <Button nativeButton={false} render={<Link href="/auth/login" />} className="mt-5 h-11 w-full bg-emerald-700 hover:bg-emerald-800">{t.goToLogin}</Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell lang={lang} title={t.createAccount} subtitle={t.saveCalculations}>
      <GoogleSignIn lang={lang} />

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <AuthField id="name" label={t.name} icon={User} type="text" autoComplete="name" placeholder={t.namePlaceholder} value={name} onChange={(e) => setName(e.target.value)} />
        <AuthField id="email" label={t.email} icon={Mail} type="email" autoComplete="email" placeholder={t.emailPlaceholder} value={email} onChange={(e) => setEmail(e.target.value)} required />
        <PasswordField id="password" label={t.password} showLabel={AUTH_UI_TEXTS[lang].showPassword} hideLabel={AUTH_UI_TEXTS[lang].hidePassword} autoComplete="new-password" placeholder={t.passwordPlaceholder} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />

        <AuthError>{error}</AuthError>

        <Button type="submit" disabled={loading} className="h-11 w-full gap-2 bg-emerald-700 text-sm font-semibold hover:bg-emerald-800">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <UserPlus className="h-4 w-4" aria-hidden />}
          {loading ? t.creatingAccount : t.createAccount}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        {t.alreadyHaveAccount}{" "}
        <Link href="/auth/login" className="font-semibold text-emerald-700 underline-offset-4 hover:underline">{t.signIn}</Link>
      </p>
    </AuthShell>
  );
}
