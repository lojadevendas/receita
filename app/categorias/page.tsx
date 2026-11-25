import { CategoriesGrid } from "@/components/sections/CategoriesGrid";
import { PageHeader } from "@/components/ui/PageHeader";
import { getEbooks } from "@/lib/data";

export const metadata = { title: "Categorias" };
export const revalidate = 60;

export default async function CategoriasPage() {
  const all = await getEbooks();
  const counts = all.reduce<Record<string, number>>((acc, e) => ((acc[e.category] = (acc[e.category] ?? 0) + 1), acc), {});
  return (
    <>
      <PageHeader title="Categorias" text="Do bolo de domingo ao caril de sexta-feira: escolha por onde começar." />
      <section className="container-cb py-16"><CategoriesGrid counts={counts} /></section>
    </>
  );
}
