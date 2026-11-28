"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { CategoryIcon } from "../ui/CategoryIcon";

export function CategoriesGrid({ counts }: { counts?: Record<string, number> }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {/* Com contagens, esconde as categorias que ainda não têm eBooks publicados. */}
      {CATEGORIES.filter((c) => !counts || (counts[c.slug] ?? 0) > 0).map((c) => (
        <li key={c.slug}>
          <Link href={`/ebooks?categoria=${c.slug}`} className="group relative flex h-full items-start gap-5 overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-canela/10 transition hover:ring-acafrao/40">
            <motion.span
              className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl"
              style={{ backgroundColor: `${c.accent}1A`, color: c.accent }}
              whileHover={{ rotate: -8, scale: 1.08 }}
              transition={{ type: "spring", stiffness: 300, damping: 14 }}
            >
              <CategoryIcon slug={c.slug} className="h-12 w-12 transition-transform duration-500 group-hover:-translate-y-0.5" />
            </motion.span>
            <span className="flex flex-col">
              <span className="font-display text-2xl leading-tight">{c.name}</span>
              <span className="mt-1.5 text-[0.95rem] leading-relaxed text-canela">{c.description}</span>
              {counts && <span className="mt-3 text-sm font-semibold" style={{ color: c.accent }}>{counts[c.slug] ?? 0} {counts[c.slug] === 1 ? "eBook" : "eBooks"}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
