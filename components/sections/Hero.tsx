"use client";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";

const HeroScene = dynamic(() => import("../three/HeroScene"), {
  ssr: false,
  loading: () => <div className="h-full w-full" />,
});

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-cacau text-nata">
      {/* luz quente de fundo */}
      <div aria-hidden className="pointer-events-none absolute -right-40 top-10 h-[640px] w-[640px] rounded-full bg-acafrao/25 blur-[140px]" />
      <div aria-hidden className="pointer-events-none absolute -left-32 bottom-0 h-[420px] w-[420px] rounded-full bg-ouro/10 blur-[120px]" />

      <div className="container-cb relative grid min-h-[100svh] items-center gap-6 pb-16 pt-28 lg:grid-cols-[1.05fr_1fr] lg:pb-10">
        <div className="relative z-10 order-2 lg:order-1">
          <motion.h1
            className="text-[clamp(3rem,7.5vw,6.2rem)] leading-[0.98]"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}
          >
            Descubra o prazer de cozinhar!
          </motion.h1>
          <motion.p
            className="mt-6 max-w-[34ch] text-lg leading-relaxed text-nata/80 sm:text-xl"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15, ease }}
          >
            Explore receitas incríveis e transforme a sua cozinha.
          </motion.p>
          <motion.div
            className="mt-9 flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease }}
          >
            <Link href="/ebooks" className="btn-primary">Explorar eBooks</Link>
            <Link href="#destaques" className="btn border border-nata/30 text-nata hover:bg-nata/10">Ver Mais</Link>
          </motion.div>
          <motion.p
            className="mt-10 max-w-sm text-sm text-nata/60"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
          >
            Pague com M-Pesa ou e-Mola e descarregue o PDF assim que o pagamento for confirmado.
          </motion.p>
        </div>

        <motion.div
          className="relative order-1 h-[46svh] min-h-[320px] lg:order-2 lg:h-[78svh]"
          initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, delay: 0.2, ease }}
        >
          <HeroScene />
          <p className="pointer-events-none absolute bottom-2 left-1/2 hidden -translate-x-1/2 text-xs text-nata/50 lg:block">Passe o cursor sobre o livro para o abrir</p>
        </motion.div>
      </div>
    </section>
  );
}
