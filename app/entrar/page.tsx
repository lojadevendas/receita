"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { supabaseBrowser } from "@/lib/supabase/browser";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/admin";
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) { setError("Configure o Supabase no ficheiro .env para ativar o acesso."); return; }
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    if (error) { setError("Email ou palavra-passe incorretos."); setBusy(false); return; }
    router.replace(next.startsWith("/") ? next : "/admin");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-livro">
      <Logo />
      <h1 className="mt-6 text-3xl">Entrar no painel</h1>
      <div className="mt-6 space-y-4">
        <div><label htmlFor="email" className="label">Email</label><input id="email" name="email" type="email" required className="field" autoComplete="email" /></div>
        <div><label htmlFor="password" className="label">Palavra-passe</label><input id="password" name="password" type="password" required className="field" autoComplete="current-password" /></div>
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      <button type="submit" className="btn-primary mt-6 w-full" disabled={busy}>{busy ? "A entrar…" : "Entrar"}</button>
    </form>
  );
}

export default function EntrarPage() {
  return (
    <section className="grid min-h-screen place-items-center bg-nata-200 px-5 pt-20">
      <Suspense><LoginForm /></Suspense>
    </section>
  );
}
