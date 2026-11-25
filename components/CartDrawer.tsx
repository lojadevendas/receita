"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { cartTotal, useCart } from "@/lib/cart";
import { formatMT } from "@/lib/format";
import { CoverArt } from "./ui/CoverArt";

export function CartDrawer() {
  const { items, open, setOpen, remove } = useCart();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-cacau/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog" aria-modal="true" aria-label="Carrinho"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-nata shadow-2xl"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <div className="flex items-center justify-between border-b border-canela/10 px-6 py-5">
              <h2 className="text-2xl">O seu carrinho</h2>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-black/5" aria-label="Fechar carrinho"><X aria-hidden /></button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <p className="text-lg text-canela">O carrinho está vazio.</p>
                <Link href="/ebooks" onClick={() => setOpen(false)} className="btn-primary">Explorar eBooks</Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-canela/10 overflow-y-auto px-6">
                  <AnimatePresence initial={false}>
                    {items.map((i) => (
                      <motion.li key={i.id} layout exit={{ opacity: 0, x: 40 }} className="flex items-center gap-4 py-4">
                        <div className="w-14 shrink-0"><CoverArt title={i.title} color={i.cover_color} coverUrl={i.cover_url} /></div>
                        <div className="min-w-0 flex-1">
                          <Link href={`/ebooks/${i.slug}`} onClick={() => setOpen(false)} className="font-display text-lg leading-tight hover:text-acafrao-600">{i.title}</Link>
                          <p className="text-sm text-canela">eBook em PDF</p>
                        </div>
                        <p className="font-semibold">{formatMT(i.price_mt)}</p>
                        <button type="button" onClick={() => remove(i.id)} className="rounded-full p-2 text-canela hover:bg-black/5 hover:text-red-700" aria-label={`Remover ${i.title}`}>
                          <Trash2 size={18} aria-hidden />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-canela/10 px-6 py-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-canela">Total</span>
                    <span className="font-display text-3xl">{formatMT(cartTotal(items))}</span>
                  </div>
                  <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary mt-4 w-full">Finalizar compra</Link>
                  <Link href="/carrinho" onClick={() => setOpen(false)} className="mt-3 block text-center text-sm font-medium text-canela underline-offset-4 hover:underline">Ver carrinho completo</Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
