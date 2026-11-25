"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CoverArt } from "@/components/ui/CoverArt";
import { CATEGORIES } from "@/lib/categories";
import { slugify } from "@/lib/format";
import { supabaseBrowser } from "@/lib/supabase/browser";
import type { Ebook } from "@/lib/types";

const empty: Partial<Ebook> = {
  title: "", subtitle: "", short_description: "", description: "", category: CATEGORIES[0].slug, price_mt: 0, recipes_count: 0, pages: 0,
  contents: [], benefits: [], cover_color: "#E8731C", is_published: true, is_featured: false,
};

export function EbookForm({ initial }: { initial?: Ebook }) {
  const router = useRouter();
  const db = supabaseBrowser();
  const [e, setE] = useState<Partial<Ebook>>(initial ?? empty);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof Ebook>(k: K, v: Ebook[K]) => setE((s) => ({ ...s, [k]: v }));

  async function upload(bucket: string, file: File, slug: string) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
    const path = `${slug}/${Date.now()}.${ext}`;
    const { error } = await db.storage.from(bucket).upload(path, file, { upsert: true, contentType: file.type });
    if (error) throw new Error(`Falha ao carregar ${file.name}: ${error.message}`);
    return path;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true); setError(null);
    try {
      const slug = initial?.slug ?? slugify(e.title ?? "");
      const row: Partial<Ebook> = { ...e, slug };
      delete (row as { id?: string }).id;
      delete (row as { created_at?: string }).created_at;
      if (coverFile) {
        const path = await upload("covers", coverFile, slug);
        row.cover_url = db.storage.from("covers").getPublicUrl(path).data.publicUrl;
      }
      if (pdfFile) {
        if (pdfFile.type !== "application/pdf") throw new Error("O ficheiro do eBook tem de ser PDF.");
        row.pdf_path = await upload("ebooks-pdf", pdfFile, slug);
        if (initial?.pdf_path) await db.storage.from("ebooks-pdf").remove([initial.pdf_path]);
      }
      const { error } = initial
        ? await db.from("ebooks").update(row).eq("id", initial.id)
        : await db.from("ebooks").insert(row);
      if (error) throw new Error(error.code === "23505" ? "Já existe um eBook com este título." : error.message);
      router.push("/admin/ebooks");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const lines = (v?: string[]) => (v ?? []).join("\n");
  const toLines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

  return (
    <form onSubmit={submit} className="grid gap-8 xl:grid-cols-[1fr_260px]">
      <div className="grid gap-5 rounded-2xl bg-white p-6 ring-1 ring-canela/10 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label" htmlFor="f-title">Título</label><input id="f-title" required className="field" value={e.title ?? ""} onChange={(x) => set("title", x.target.value)} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="f-sub">Subtítulo</label><input id="f-sub" className="field" value={e.subtitle ?? ""} onChange={(x) => set("subtitle", x.target.value)} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="f-short">Descrição curta (cartão da loja)</label><textarea id="f-short" required rows={2} maxLength={220} className="field" value={e.short_description ?? ""} onChange={(x) => set("short_description", x.target.value)} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="f-desc">Descrição completa</label><textarea id="f-desc" required rows={5} className="field" value={e.description ?? ""} onChange={(x) => set("description", x.target.value)} /></div>
        <div><label className="label" htmlFor="f-cat">Categoria</label>
          <select id="f-cat" className="field" value={e.category} onChange={(x) => set("category", x.target.value)}>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <div><label className="label" htmlFor="f-price">Preço (MT)</label><input id="f-price" type="number" min={0} required className="field" value={e.price_mt ?? 0} onChange={(x) => set("price_mt", Number(x.target.value))} /></div>
        <div><label className="label" htmlFor="f-rec">Número de receitas</label><input id="f-rec" type="number" min={0} className="field" value={e.recipes_count ?? 0} onChange={(x) => set("recipes_count", Number(x.target.value))} /></div>
        <div><label className="label" htmlFor="f-pages">Páginas</label><input id="f-pages" type="number" min={0} className="field" value={e.pages ?? 0} onChange={(x) => set("pages", Number(x.target.value))} /></div>
        <div><label className="label" htmlFor="f-contents">Receitas em destaque (uma por linha)</label><textarea id="f-contents" rows={5} className="field" defaultValue={lines(e.contents)} onChange={(x) => set("contents", toLines(x.target.value))} /></div>
        <div><label className="label" htmlFor="f-benefits">Benefícios (um por linha)</label><textarea id="f-benefits" rows={5} className="field" defaultValue={lines(e.benefits)} onChange={(x) => set("benefits", toLines(x.target.value))} /></div>
        <div><label className="label" htmlFor="f-cover">Imagem de capa (JPG, PNG ou WebP)</label><input id="f-cover" type="file" accept="image/jpeg,image/png,image/webp" className="field" onChange={(x) => setCoverFile(x.target.files?.[0] ?? null)} /></div>
        <div><label className="label" htmlFor="f-pdf">Ficheiro do eBook (PDF)</label><input id="f-pdf" type="file" accept="application/pdf" className="field" onChange={(x) => setPdfFile(x.target.files?.[0] ?? null)} />
          {initial?.pdf_path && !pdfFile && <p className="mt-1 text-xs text-green-800">PDF atual: {initial.pdf_path.split("/").pop()}</p>}
        </div>
        <div><label className="label" htmlFor="f-color">Cor da capa (se não houver imagem)</label><input id="f-color" type="color" className="h-12 w-24 rounded-lg" value={e.cover_color} onChange={(x) => set("cover_color", x.target.value)} /></div>
        <div className="flex flex-col justify-end gap-3">
          <label className="flex items-center gap-2"><input type="checkbox" className="accent-acafrao" checked={!!e.is_published} onChange={(x) => set("is_published", x.target.checked)} /> Publicado na loja</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="accent-acafrao" checked={!!e.is_featured} onChange={(x) => set("is_featured", x.target.checked)} /> Destaque na página inicial</label>
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800 sm:col-span-2">{error}</p>}
        <div className="flex gap-3 sm:col-span-2">
          <button type="submit" className="btn-primary" disabled={busy}>{busy ? "A guardar…" : initial ? "Guardar alterações" : "Adicionar eBook"}</button>
          <button type="button" className="btn-outline" onClick={() => router.back()}>Cancelar</button>
        </div>
      </div>
      <div>
        <p className="label">Pré-visualização da capa</p>
        <CoverArt title={e.title || "Título do eBook"} subtitle={e.subtitle} color={e.cover_color ?? "#E8731C"} coverUrl={coverFile ? URL.createObjectURL(coverFile) : e.cover_url} className="shadow-livro" />
      </div>
    </form>
  );
}
