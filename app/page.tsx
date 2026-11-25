import Link from "next/link";
import { Advantages } from "@/components/sections/Advantages";
import { CategoriesGrid } from "@/components/sections/CategoriesGrid";
import { ContactForm } from "@/components/sections/ContactForm";
import { Faq } from "@/components/sections/Faq";
import { Hero } from "@/components/sections/Hero";
import { Testimonials } from "@/components/sections/Testimonials";
import { EbookCard } from "@/components/ui/EbookCard";
import { SectionHead } from "@/components/ui/SectionHead";
import { getApprovedReviews, getEbooks } from "@/lib/data";

export const revalidate = 60;

export default async function Home() {
  const [featured, all, reviews] = await Promise.all([getEbooks({ featured: true }), getEbooks(), getApprovedReviews()]);
  const counts = all.reduce<Record<string, number>>((acc, e) => ((acc[e.category] = (acc[e.category] ?? 0) + 1), acc), {});
  const shown = (featured.length ? featured : all).slice(0, 4);

  return (
    <>
      <Hero />

      <section id="destaques" className="section scroll-mt-20">
        <div className="container-cb">
          <SectionHead
            title="Os livros mais pedidos da nossa cozinha"
            text="Cada eBook é um PDF pronto a usar, com receitas explicadas passo a passo."
            action={<Link href="/ebooks" className="btn-outline shrink-0">Ver todos os eBooks</Link>}
          />
          <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((e) => <EbookCard key={e.id} ebook={e} />)}
          </div>
        </div>
      </section>

      <section className="section bg-nata-200/60">
        <div className="container-cb">
          <SectionHead title="Escolha pelo que lhe apetece cozinhar" />
          <CategoriesGrid counts={counts} />
        </div>
      </section>

      <section className="section">
        <div className="container-cb">
          <SectionHead title="Porque comprar na ChefBook" />
          <Advantages />
        </div>
      </section>

      <section className="section bg-cacau text-nata">
        <div className="container-cb grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="h-section">Uma cozinha moçambicana, aberta a todo o continente</h2>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-nata/80">
            <p>A ChefBook reúne receitas de casa em livros digitais fáceis de seguir. Começámos pelos pratos que crescemos a comer, da matapa ao caril de amendoim, e alargámos a outras cozinhas africanas, aos doces e às bebidas naturais.</p>
            <p>Escrevemos com medidas que toda a gente tem em casa e com ingredientes que se encontram nos mercados locais.</p>
            <Link href="/sobre" className="btn border border-nata/30 text-nata hover:bg-nata/10">Conhecer a ChefBook</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-cb">
          <SectionHead title="O que dizem os nossos leitores" />
          <Testimonials reviews={reviews} />
        </div>
      </section>

      <section id="perguntas" className="section bg-nata-200/60">
        <div className="container-cb grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <h2 className="h-section">Perguntas frequentes</h2>
          <Faq />
        </div>
      </section>

      <section id="contacto" className="section">
        <div className="container-cb grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="h-section">Fale connosco</h2>
            <p className="lead mt-4">Dúvidas sobre um eBook, um pagamento ou uma encomenda? Escreva-nos ou use o botão do WhatsApp.</p>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
