import "server-only";
import seed from "./seed-ebooks.json";
import { supabaseConfigured } from "./env";
import { supabaseServer } from "./supabase/server";
import type { Ebook, Review } from "./types";

// Catálogo de demonstração usado quando o Supabase ainda não está configurado.
const demo: Ebook[] = (seed as Omit<Ebook, "id" | "cover_url" | "pdf_path" | "is_published">[]).map((e) => ({
  ...e,
  id: `demo-${e.slug}`,
  cover_url: null,
  pdf_path: null,
  is_published: true,
}));

const PUBLIC_COLUMNS =
  "id,slug,title,subtitle,short_description,description,category,price_mt,recipes_count,pages,contents,benefits,cover_url,cover_color,is_published,is_featured,created_at";

export async function getEbooks(opts: { category?: string; featured?: boolean; q?: string } = {}): Promise<Ebook[]> {
  if (!supabaseConfigured) {
    return demo.filter(
      (e) =>
        (!opts.category || e.category === opts.category) &&
        (!opts.featured || e.is_featured) &&
        (!opts.q || `${e.title} ${e.short_description}`.toLowerCase().includes(opts.q.toLowerCase())),
    );
  }
  let query = (await supabaseServer()).from("ebooks").select(PUBLIC_COLUMNS).eq("is_published", true).order("created_at", { ascending: false });
  if (opts.category) query = query.eq("category", opts.category);
  if (opts.featured) query = query.eq("is_featured", true);
  if (opts.q) query = query.or(`title.ilike.%${opts.q.replace(/[%,()]/g, "")}%,short_description.ilike.%${opts.q.replace(/[%,()]/g, "")}%`);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map((e) => ({ ...e, pdf_path: null })) as Ebook[];
}

export async function getEbookBySlug(slug: string): Promise<Ebook | null> {
  if (!supabaseConfigured) return demo.find((e) => e.slug === slug) ?? null;
  const { data } = await (await supabaseServer()).from("ebooks").select(PUBLIC_COLUMNS).eq("slug", slug).eq("is_published", true).maybeSingle();
  return data ? ({ ...data, pdf_path: null } as Ebook) : null;
}

export async function getApprovedReviews(ebookId?: string): Promise<Review[]> {
  if (!supabaseConfigured) return [];
  let q = (await supabaseServer()).from("reviews").select("id,ebook_id,name,rating,comment,approved,created_at").eq("approved", true).order("created_at", { ascending: false }).limit(9);
  if (ebookId) q = q.eq("ebook_id", ebookId);
  const { data } = await q;
  return (data ?? []) as Review[];
}
