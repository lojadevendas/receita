"use client";
import { useEffect, useState } from "react";
import { AdminTitle, Card } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { supabaseBrowser } from "@/lib/supabase/browser";

type Row = { id: string; name: string; rating: number; comment: string; approved: boolean; created_at: string; ebooks: { title: string } | null };

export default function AdminDepoimentos() {
  const db = supabaseBrowser();
  const [rows, setRows] = useState<Row[]>([]);
  const load = () => db.from("reviews").select("id,name,rating,comment,approved,created_at,ebooks(title)").order("created_at", { ascending: false }).then(({ data }) => setRows((data ?? []) as unknown as Row[]));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = async (r: Row) => { await db.from("reviews").update({ approved: !r.approved }).eq("id", r.id); load(); };
  const remove = async (r: Row) => { if (confirm("Eliminar este depoimento?")) { await db.from("reviews").delete().eq("id", r.id); load(); } };

  return (
    <>
      <AdminTitle title="Depoimentos" />
      <p className="mb-6 max-w-2xl text-canela">Só compradores com encomenda paga podem enviar depoimentos. Nenhum aparece no site antes de ser aprovado aqui.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map((r) => (
          <Card key={r.id}>
            <div className="flex justify-between gap-4 text-sm text-canela"><span>{r.ebooks?.title ?? "eBook removido"}</span><span>{formatDate(r.created_at)}</span></div>
            <p className="mt-2 text-ouro-600">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</p>
            <p className="mt-2">{r.comment}</p>
            <p className="mt-2 text-sm font-semibold">{r.name}</p>
            <div className="mt-4 flex gap-2">
              <button type="button" className={r.approved ? "btn-outline !py-2 text-sm" : "btn-primary !py-2 text-sm"} onClick={() => toggle(r)}>{r.approved ? "Retirar do site" : "Aprovar e publicar"}</button>
              <button type="button" className="btn !py-2 text-sm text-red-700 hover:bg-red-50" onClick={() => remove(r)}>Eliminar</button>
            </div>
          </Card>
        ))}
      </div>
      {rows.length === 0 && <p className="text-canela">Ainda não há depoimentos.</p>}
    </>
  );
}
