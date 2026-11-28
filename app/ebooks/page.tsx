import Link from "next/link";
import { Search } from "lucide-react";
import { EbookCard } from "@/components/ui/EbookCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { CATEGORIES, categoryName } from "@/lib/categories";
import { getEbooks } from "@/lib/data";

export const metadata = { title: "eBooks" };
export const revalidate = 60;

export default async function EbooksPage({ searchParams }: { searchParams: Promise<{ categoria?: string; q?: string }> }) {
  const sp = await searchParams;
  const category = CATEGORIES.some((c) => c.slug === sp.categoria) ? sp.categoria : undefined;
  const q = sp.q?.trim().slice(0, 60) || undefined;
  const ebooks = await getEbooks({ category, q });
  const chip = (active: boolean) => `rounded-full px-4 py-2 text-sm font-medium transition ${active ? "bg-cacau text-nata" : "bg-white text-canela ring-1 ring-canela/15 hover:ring-canela/40"}`;

  return (
    <>
      <PageHeader title={category ? categoryName(category) : "Todos os eBooks"} text="Livros de receitas em PDF, entregues logo após o pagamento." />
      <section className="container-cb py-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Filtrar por categoria" className="flex flex-wrap gap-2">
            <Link href="/ebooks" className={chip(!category)}>Todos</Link>
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={`/ebooks?categoria=${c.slug}`} className={chip(category === c.slug)} aria-current={category === c.slug ? "page" : undefined}>{c.name}</Link>
            ))}
          </nav>
          <form className="relative w-full lg:w-72" role="search">
            {category && <input type="hidden" name="categoria" value={category} />}
            <label htmlFor="q" className="sr-only">Pesquisar eBooks</label>
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-canela/60" size={18} aria-hidden />
            <input id="q" name="q" defaultValue={q} placeholder="Pesquisar receitas ou livros" className="field !rounded-full !pl-11" />
          </form>
        </div>

        {ebooks.length === 0 ? (
          <div className="mt-16 text-center">
            <p className="font-display text-2xl">Nenhum eBook encontrado{q ? ` para “${q}”` : ""}.</p>
            <Link href="/ebooks" className="btn-outline mt-6">Ver todos os eBooks</Link>
          </div>
        ) : (
          <div className="mt-14 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
            {ebooks.map((e) => <EbookCard key={e.id} ebook={e} />)}
          </div>
        )}
      </section>
    </>
  );
}
