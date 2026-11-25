"use client";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import { categoryName } from "@/lib/categories";
import { formatMT } from "@/lib/format";
import type { Ebook } from "@/lib/types";
import { AddToCartButton } from "./AddToCartButton";
import { CoverArt } from "./CoverArt";

export function EbookCard({ ebook }: { ebook: Ebook }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 200, damping: 18 });
  const glare = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);

  const item = { id: ebook.id, slug: ebook.slug, title: ebook.title, price_mt: ebook.price_mt, cover_color: ebook.cover_color, cover_url: ebook.cover_url };

  return (
    <article className="group flex flex-col">
      <div
        ref={ref}
        className="relative mx-auto w-[78%] [perspective:900px]"
        onPointerMove={(e) => {
          const r = ref.current!.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => { mx.set(0); my.set(0); }}
      >
        <Link href={`/ebooks/${ebook.slug}`} aria-label={`Ver detalhes de ${ebook.title}`}>
          <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="relative">
            {/* páginas por trás da capa, para dar espessura */}
            <div className="absolute inset-y-[1.5%] right-[-4%] left-[3%] rounded-r-md bg-[repeating-linear-gradient(90deg,#F6EBD5_0_2px,#E9DCC1_2px_3px)] [transform:translateZ(-18px)]" />
            <div className="relative shadow-livro [transform:translateZ(10px)]">
              <CoverArt title={ebook.title} subtitle={ebook.subtitle} color={ebook.cover_color} coverUrl={ebook.cover_url} />
              <motion.div
                className="pointer-events-none absolute inset-0 rounded-r-md opacity-0 transition-opacity group-hover:opacity-100"
                style={{ background: useTransform(glare, (g) => `radial-gradient(circle at ${g} 20%, rgba(255,255,255,.28), transparent 55%)`) }}
              />
            </div>
          </motion.div>
        </Link>
      </div>

      <div className="mt-7 flex flex-1 flex-col">
        <p className="text-sm text-canela-400">{categoryName(ebook.category)}, {ebook.recipes_count} receitas</p>
        <h3 className="mt-1 text-2xl leading-tight">
          <Link href={`/ebooks/${ebook.slug}`} className="hover:text-acafrao-600">{ebook.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.95rem] leading-relaxed text-canela">{ebook.short_description}</p>
        <p className="mt-4 font-display text-2xl text-acafrao-600">{formatMT(ebook.price_mt)}</p>
        <div className="mt-4 grid gap-2">
          <AddToCartButton item={item} variant="buy" className="w-full !py-2.5" />
          <Link href={`/ebooks/${ebook.slug}`} className="btn-outline w-full !py-2.5">Ver detalhes</Link>
        </div>
      </div>
    </article>
  );
}
