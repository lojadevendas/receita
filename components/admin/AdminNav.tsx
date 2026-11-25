"use client";
import { BookOpen, Inbox, LayoutDashboard, LogOut, MessageSquareQuote, Receipt, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Logo } from "../ui/Logo";

const LINKS = [
  { href: "/admin", label: "Vendas", icon: LayoutDashboard },
  { href: "/admin/ebooks", label: "eBooks", icon: BookOpen },
  { href: "/admin/encomendas", label: "Encomendas", icon: Receipt },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
  { href: "/admin/depoimentos", label: "Depoimentos", icon: MessageSquareQuote },
  { href: "/admin/mensagens", label: "Mensagens", icon: Inbox },
];

export function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <aside className="border-b border-canela/10 bg-cacau text-nata lg:sticky lg:top-0 lg:h-screen lg:border-b-0">
      <div className="flex items-center justify-between p-5 lg:block">
        <Link href="/"><Logo tone="light" /></Link>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-acafrao text-white" : "text-nata/75 hover:bg-white/10"}`}>
              <Icon size={18} aria-hidden /> {label}
            </Link>
          );
        })}
      </nav>
      <div className="hidden p-5 text-sm text-nata/60 lg:absolute lg:bottom-0 lg:block">
        <p className="truncate">{email}</p>
        <button type="button" className="mt-2 flex items-center gap-2 text-nata/80 hover:text-acafrao"
          onClick={async () => { await supabaseBrowser().auth.signOut(); router.replace("/entrar"); router.refresh(); }}>
          <LogOut size={16} aria-hidden /> Terminar sessão
        </button>
      </div>
    </aside>
  );
}
