"use client";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CoverArt } from "@/components/ui/CoverArt";
import { cartTotal, useCart } from "@/lib/cart";
import { formatMT } from "@/lib/format";

export default function CarrinhoPage() {
  const { items, remove, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const list = mounted ? items : [];

  return (
    <section className="container-cb min-h-[70vh] pb-20 pt-32">
      <h1 className="text-5xl">Carrinho</h1>
      {list.length === 0 ? (
        <div className="mt-10">
          <p className="lead">O carrinho está vazio.</p>
          <Link href="/ebooks" className="btn-primary mt-6">Explorar eBooks</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <ul className="divide-y divide-canela/10 border-y border-canela/10">
            {list.map((i) => (
              <li key={i.id} className="flex items-center gap-5 py-5">
                <div className="w-20 shrink-0"><CoverArt title={i.title} color={i.cover_color} coverUrl={i.cover_url} /></div>
                <div className="flex-1">
                  <Link href={`/ebooks/${i.slug}`} className="font-display text-2xl hover:text-acafrao-600">{i.title}</Link>
                  <p className="text-canela">eBook em PDF, entrega imediata</p>
                </div>
                <p className="text-lg font-semibold">{formatMT(i.price_mt)}</p>
                <button type="button" onClick={() => remove(i.id)} className="rounded-full p-2 text-canela hover:bg-black/5 hover:text-red-700" aria-label={`Remover ${i.title}`}><Trash2 size={20} aria-hidden /></button>
              </li>
            ))}
          </ul>
          <div className="h-fit rounded-3xl bg-white p-8 ring-1 ring-canela/10">
            <div className="flex justify-between text-canela"><span>{list.length} {list.length === 1 ? "eBook" : "eBooks"}</span><span>{formatMT(cartTotal(list))}</span></div>
            <div className="mt-2 flex justify-between text-canela"><span>Entrega</span><span>Digital, grátis</span></div>
            <div className="mt-5 flex items-baseline justify-between border-t border-canela/10 pt-5">
              <span className="font-semibold">Total</span><span className="font-display text-4xl">{formatMT(cartTotal(list))}</span>
            </div>
            <Link href="/checkout" className="btn-primary mt-6 w-full">Finalizar compra</Link>
            <button type="button" onClick={clear} className="mt-3 w-full text-sm text-canela underline-offset-4 hover:underline">Esvaziar carrinho</button>
          </div>
        </div>
      )}
    </section>
  );
}
