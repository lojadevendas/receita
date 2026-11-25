"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import { NewsletterForm } from "./sections/NewsletterForm";
import { Logo } from "./ui/Logo";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <footer className="bg-cacau text-nata/80">
      <div className="container-cb grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-xs font-display text-xl text-nata">Receitas deliciosas ao teu alcance!</p>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-ouro-300">Loja</h2>
          <ul className="mt-4 space-y-2.5">
            <li><Link href="/ebooks" className="hover:text-acafrao">Todos os eBooks</Link></li>
            <li><Link href="/carrinho" className="hover:text-acafrao">Carrinho</Link></li>
            <li><Link href="/sobre#perguntas" className="hover:text-acafrao">Perguntas frequentes</Link></li>
            <li><Link href="/contactos" className="hover:text-acafrao">Contactos</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-ouro-300">Categorias</h2>
          <ul className="mt-4 space-y-2.5">
            {CATEGORIES.map((c) => (
              <li key={c.slug}><Link href={`/ebooks?categoria=${c.slug}`} className="hover:text-acafrao">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-ouro-300">Receitas novas no seu email</h2>
          <p className="mt-4 text-sm">Uma mensagem por mês com lançamentos e uma receita grátis.</p>
          <NewsletterForm tone="dark" />
        </div>
      </div>
      <div className="border-t border-nata/10">
        <div className="container-cb flex flex-col justify-between gap-2 py-6 text-sm sm:flex-row">
          <p>© {new Date().getFullYear()} ChefBook. Todos os direitos reservados.</p>
          <p>Preços em Meticais (MT). Pagamento por M-Pesa e e-Mola.</p>
        </div>
      </div>
    </footer>
  );
}
