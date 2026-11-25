"use client";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminTitle, Card } from "@/components/admin/ui";
import { CoverArt } from "@/components/ui/CoverArt";
import { categoryName } from "@/lib/categories";
import { formatMT } from "@/lib/format";
import { supabaseBrowser } from "@/lib/supabase/browser";
import type { Ebook } from "@/lib/types";

export default function AdminEbooks() {
  const db = supabaseBrowser();
  const [ebooks, setEbooks] = useState<Ebook[] | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => db.from("ebooks").select("*").order("created_at", { ascending: false }).then(({ data }) => setEbooks((data ?? []) as Ebook[]));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function updatePrice(e: Ebook, value: string) {
    const price = Math.round(Number(value));
    if (!Number.isFinite(price) || price < 0 || price === e.price_mt) return;
    const { error } = await db.from("ebooks").update({ price_mt: price }).eq("id", e.id);
    setMsg(error ? `Erro: ${error.message}` : `Preço de “${e.title}” atualizado para ${formatMT(price)}.`);
    load();
  }

  async function togglePublished(e: Ebook) {
    await db.from("ebooks").update({ is_published: !e.is_published }).eq("id", e.id);
    load();
  }

  async function remove(e: Ebook) {
    if (!confirm(`Eliminar “${e.title}”? Esta ação não pode ser desfeita. As encomendas antigas mantêm o título.`)) return;
    const { error } = await db.from("ebooks").delete().eq("id", e.id);
    if (!error && e.pdf_path) await db.storage.from("ebooks-pdf").remove([e.pdf_path]);
    setMsg(error ? `Erro: ${error.message}` : `“${e.title}” eliminado.`);
    load();
  }

  return (
    <>
      <AdminTitle title="eBooks" action={<Link href="/admin/ebooks/novo" className="btn-primary"><Plus size={18} aria-hidden /> Adicionar eBook</Link>} />
      {msg && <p role="status" className="mb-4 rounded-xl bg-white p-3 text-sm ring-1 ring-canela/10">{msg}</p>}
      <Card className="overflow-x-auto !p-0">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-canela"><tr><th className="p-4">eBook</th><th>Categoria</th><th>Preço (MT)</th><th>PDF</th><th>Publicado</th><th className="p-4 text-right">Ações</th></tr></thead>
          <tbody className="divide-y divide-canela/10">
            {(ebooks ?? []).map((e) => (
              <tr key={e.id}>
                <td className="p-4"><div className="flex items-center gap-3"><div className="w-10"><CoverArt title={e.title} color={e.cover_color} coverUrl={e.cover_url} /></div><span className="font-semibold">{e.title}</span></div></td>
                <td>{categoryName(e.category)}</td>
                <td>
                  <label className="sr-only" htmlFor={`p-${e.id}`}>Preço de {e.title}</label>
                  <input id={`p-${e.id}`} type="number" min={0} defaultValue={e.price_mt} onBlur={(ev) => updatePrice(e, ev.target.value)} onKeyDown={(ev) => ev.key === "Enter" && (ev.target as HTMLInputElement).blur()} className="w-24 rounded-lg border border-canela/20 px-2 py-1.5" />
                </td>
                <td>{e.pdf_path ? <span className="text-green-800">Carregado</span> : <span className="text-red-700">Em falta</span>}</td>
                <td><button type="button" onClick={() => togglePublished(e)} className={`rounded-full px-3 py-1 text-xs font-semibold ${e.is_published ? "bg-green-100 text-green-900" : "bg-stone-200 text-stone-700"}`}>{e.is_published ? "Sim" : "Não"}</button></td>
                <td className="p-4 text-right">
                  <Link href={`/admin/ebooks/${e.id}`} className="inline-flex rounded-full p-2 hover:bg-black/5" aria-label={`Editar ${e.title}`}><Pencil size={17} aria-hidden /></Link>
                  <button type="button" onClick={() => remove(e)} className="rounded-full p-2 text-red-700 hover:bg-red-50" aria-label={`Eliminar ${e.title}`}><Trash2 size={17} aria-hidden /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {ebooks?.length === 0 && <p className="p-6 text-canela">Ainda não há eBooks. Adicione o primeiro.</p>}
      </Card>
    </>
  );
}
