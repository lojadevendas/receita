import { Star } from "lucide-react";
import type { Review } from "@/lib/types";

/** Mostra apenas depoimentos reais de compradores, aprovados no painel. */
export function Testimonials({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-canela/30 p-10 text-center">
        <p className="font-display text-2xl">Ainda não há depoimentos publicados.</p>
        <p className="mx-auto mt-2 max-w-md text-canela">Depois de comprar, pode deixar a sua opinião na página da encomenda. Publicamos só depoimentos de quem comprou.</p>
      </div>
    );
  }
  return (
    <ul className="grid gap-6 md:grid-cols-3">
      {reviews.map((r) => (
        <li key={r.id} className="flex flex-col rounded-3xl bg-white p-7 ring-1 ring-canela/10">
          <div className="flex gap-0.5 text-ouro" aria-label={`${r.rating} de 5 estrelas`}>
            {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={18} fill={i < r.rating ? "currentColor" : "none"} aria-hidden />)}
          </div>
          <blockquote className="mt-4 flex-1 text-lg leading-relaxed">“{r.comment}”</blockquote>
          <p className="mt-5 text-sm font-semibold text-canela">{r.name}, comprador verificado</p>
        </li>
      ))}
    </ul>
  );
}
