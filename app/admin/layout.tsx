import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { supabaseConfigured } from "@/lib/env";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Painel", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!supabaseConfigured) redirect("/entrar");
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/entrar?next=/admin");
  const { data: profile } = await supabase.from("profiles").select("role,full_name").eq("id", user.id).maybeSingle();

  if (profile?.role !== "admin") {
    return (
      <section className="grid min-h-screen place-items-center px-6">
        <div className="max-w-md text-center">
          <h1 className="text-4xl">Esta conta não tem acesso ao painel.</h1>
          <p className="mt-3 text-canela">Peça a um administrador para atribuir o papel de administrador ao email {user.email}.</p>
          <Link href="/" className="btn-primary mt-6">Voltar à loja</Link>
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-nata-200/50 lg:grid lg:grid-cols-[240px_1fr]">
      <AdminNav email={user.email ?? ""} />
      <div className="min-w-0 p-5 sm:p-8 lg:p-10">{children}</div>
    </div>
  );
}
