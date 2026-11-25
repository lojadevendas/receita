"use client";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AdminTitle, Card } from "@/components/admin/ui";
import { formatDate, formatMT } from "@/lib/format";
import { supabaseBrowser } from "@/lib/supabase/browser";

type Customer = { id: string; name: string; email: string; phone: string | null; notes: string | null; created_at: string; orders: { total_mt: number; status: string }[] };

export default function AdminClientes() {
  const db = supabaseBrowser();
  const [rows, setRows] = useState<Customer[]>([]);
  const [q, setQ] = useState("");
  const load = () => db.from("customers").select("*,orders(total_mt,status)").order("created_at", { ascending: false }).then(({ data }) => setRows((data ?? []) as Customer[]));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function saveNotes(c: Customer, notes: string) {
    if (notes === (c.notes ?? "")) return;
    await db.from("customers").update({ notes }).eq("id", c.id);
    load();
  }
  async function remove(c: Customer) {
    if (!confirm(`Eliminar o cliente ${c.name}? As encomendas ficam guardadas, sem ligação ao cliente.`)) return;
    await db.from("customers").delete().eq("id", c.id);
    load();
  }

  const shown = rows.filter((c) => !q || `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <AdminTitle title="Clientes" action={<input className="field !w-72" placeholder="Pesquisar clientes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Pesquisar clientes" />} />
      <Card className="overflow-x-auto !p-0">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="text-canela"><tr><th className="p-4">Cliente</th><th>Telefone</th><th>Compras</th><th>Total gasto</th><th>Desde</th><th>Notas</th><th className="p-4" /></tr></thead>
          <tbody className="divide-y divide-canela/10">
            {shown.map((c) => {
              const paid = c.orders.filter((o) => o.status === "paid");
              return (
                <tr key={c.id}>
                  <td className="p-4"><span className="font-semibold">{c.name}</span><br /><a href={`mailto:${c.email}`} className="text-canela hover:underline">{c.email}</a></td>
                  <td>{c.phone ? `+${c.phone}` : "—"}</td>
                  <td>{paid.length}</td>
                  <td className="font-semibold">{formatMT(paid.reduce((s, o) => s + o.total_mt, 0))}</td>
                  <td>{formatDate(c.created_at)}</td>
                  <td><input aria-label={`Notas sobre ${c.name}`} defaultValue={c.notes ?? ""} onBlur={(e) => saveNotes(c, e.target.value)} className="w-48 rounded-lg border border-canela/20 px-2 py-1.5" /></td>
                  <td className="p-4 text-right"><button type="button" onClick={() => remove(c)} className="rounded-full p-2 text-red-700 hover:bg-red-50" aria-label={`Eliminar ${c.name}`}><Trash2 size={17} aria-hidden /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-6 text-canela">Ainda não há clientes. Aparecem aqui após a primeira compra.</p>}
      </Card>
    </>
  );
}
