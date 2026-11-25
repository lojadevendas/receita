import { Advantages } from "@/components/sections/Advantages";
import { Faq } from "@/components/sections/Faq";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata = { title: "Sobre Nós" };

export default function SobrePage() {
  return (
    <>
      <PageHeader title="Sobre a ChefBook" text="Receitas deliciosas ao teu alcance!" />
      <section className="container-cb grid gap-12 py-20 lg:grid-cols-[1fr_1.4fr]">
        <h2 className="h-section">Livros de cozinha para quem cozinha todos os dias</h2>
        <div className="space-y-5 text-lg leading-relaxed text-canela">
          <p>A ChefBook nasceu da vontade de guardar as receitas de casa num formato que qualquer pessoa pode usar. Os nossos eBooks juntam pratos moçambicanos, receitas de outros países africanos, doces, bebidas e opções saudáveis e económicas.</p>
          <p>Cada receita é escrita com medidas simples, tempos de preparação e alternativas para ingredientes difíceis de encontrar. Vendemos em formato digital para que o livro chegue a si no mesmo minuto em que paga, sem custos de envio.</p>
        </div>
      </section>
      <section className="bg-nata-200/60 py-20">
        <div className="container-cb">
          <h2 className="h-section mb-12">Vantagens de comprar os nossos eBooks</h2>
          <Advantages />
        </div>
      </section>
      <section id="perguntas" className="container-cb grid scroll-mt-24 gap-12 py-20 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="h-section">Perguntas frequentes</h2>
        <Faq />
      </section>
    </>
  );
}
