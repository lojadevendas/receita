import { Check, FileText, Smartphone, Zap } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Testimonials } from "@/components/sections/Testimonials";
import { DetailBookLazy } from "@/components/three/DetailBookLazy";
import { AddToCartButton } from "@/components/ui/AddToCartButton";
import { EbookCard } from "@/components/ui/EbookCard";
import { categoryName } from "@/lib/categories";
import { getApprovedReviews, getEbookBySlug, getEbooks } from "@/lib/data";
import { formatMT } from "@/lib/format";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const e = await getEbookBySlug((await params).slug);
  return e ? { title: e.title, description: e.short_description } : { title: "eBook não encontrado" };
}

export default async function EbookPage({ params }: Props) {
  const ebook = await getEbookBySlug((await params).slug);
  if (!ebook) notFound();
  const [related, reviews] = await Promise.all([
    getEbooks({ category: ebook.category }),
    ebook.id.startsWith("demo-") ? Promise.resolve([]) : getApprovedReviews(ebook.id),
  ]);
  const item = { id: ebook.id, slug: ebook.slug, title: ebook.title, price_mt: ebook.price_mt, cover_color: ebook.cover_color, cover_url: ebook.cover_url };

  return (
    <>
      <section className="bg-gradient-to-b from-nata-200 to-nata pt-28">
        <div className="container-cb grid items-center gap-10 pb-16 lg:grid-cols-2">
          <div className="h-[440px] sm:h-[540px]">
            <DetailBookLazy title={ebook.title} subtitle={ebook.subtitle} color={ebook.cover_color} coverUrl={ebook.cover_url} />
          </div>
          <div>
            <nav aria-label="Caminho" className="text-sm text-canela">
              <Link href="/ebooks" className="hover:text-acafrao">eBooks</Link> / <Link href={`/ebooks?categoria=${ebook.category}`} className="hover:text-acafrao">{categoryName(ebook.category)}</Link>
            </nav>
            <h1 className="mt-3 text-[clamp(2.4rem,5vw,4rem)] leading-[1.02]">{ebook.title}</h1>
            {ebook.subtitle && <p className="mt-3 text-xl text-canela">{ebook.subtitle}</p>}
            <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-canela/15 py-5">
              <div><dt className="text-sm text-canela">Receitas</dt><dd className="font-display text-3xl">{ebook.recipes_count}</dd></div>
              <div><dt className="text-sm text-canela">Páginas</dt><dd className="font-display text-3xl">{ebook.pages}</dd></div>
              <div><dt className="text-sm text-canela">Formato</dt><dd className="font-display text-3xl">PDF</dd></div>
            </dl>
            <p className="mt-8 font-display text-5xl text-acafrao-600">{formatMT(ebook.price_mt)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <AddToCartButton item={item} variant="buy" />
              <AddToCartButton item={item} />
            </div>
          </div>
        </div>
      </section>

      <section className="container-cb grid gap-14 py-20 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2 className="text-3xl">Sobre este livro</h2>
          <p className="mt-4 max-w-[65ch] text-lg leading-relaxed text-canela">{ebook.description}</p>

          {ebook.contents.length > 0 && (
            <>
              <h2 className="mt-12 text-3xl">Algumas receitas que vai encontrar</h2>
              <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {ebook.contents.map((c) => <li key={c} className="border-b border-canela/10 pb-3 text-lg">{c}</li>)}
              </ul>
            </>
          )}

          {ebook.benefits.length > 0 && (
            <>
              <h2 className="mt-12 text-3xl">O que ganha com este eBook</h2>
              <ul className="mt-5 space-y-3">
                {ebook.benefits.map((b) => (
                  <li key={b} className="flex gap-3 text-lg"><Check className="mt-1 shrink-0 text-acafrao" size={20} aria-hidden />{b}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="h-fit rounded-3xl bg-cacau p-8 text-nata lg:sticky lg:top-28">
          <h2 className="text-2xl">Formato e entrega</h2>
          <ul className="mt-6 space-y-5 text-nata/80">
            <li className="flex gap-3"><FileText className="shrink-0 text-ouro" aria-hidden /> <span>Ficheiro PDF de {ebook.pages} páginas, a cores.</span></li>
            <li className="flex gap-3"><Zap className="shrink-0 text-ouro" aria-hidden /> <span>Entrega digital imediata: o botão de download aparece assim que o pagamento é confirmado.</span></li>
            <li className="flex gap-3"><Smartphone className="shrink-0 text-ouro" aria-hidden /> <span>Abre no telemóvel, tablet ou computador, e pode ser impresso.</span></li>
          </ul>
          <p className="mt-6 text-sm text-nata/60">Pagamento por M-Pesa ou e-Mola, a partir do seu telemóvel.</p>
        </aside>
      </section>

      {reviews.length > 0 && (
        <section className="container-cb pb-20">
          <h2 className="mb-8 text-3xl">Opiniões de quem comprou</h2>
          <Testimonials reviews={reviews} />
        </section>
      )}

      {related.filter((r) => r.id !== ebook.id).length > 0 && (
        <section className="bg-nata-200/60 py-20">
          <div className="container-cb">
            <h2 className="mb-12 text-3xl">Mais em {categoryName(ebook.category)}</h2>
            <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
              {related.filter((r) => r.id !== ebook.id).slice(0, 4).map((e) => <EbookCard key={e.id} ebook={e} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
