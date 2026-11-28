"use client";
import { Fragment, useEffect, useState } from "react";
import { AdminTitle, Card, STATUS_LABEL, StatusBadge } from "@/components/admin/ui";
import { formatDate, formatMT } from "@/lib/format";
import { supabaseBrowser } from "@/lib/supabase/browser";
import type { Order, OrderStatus } from "@/lib/types";

const isManual = (o: Order) => o.provider_response?.mode === "manual";
const methodLabel = (o: Order) => (o.payment_method === "mpesa" ? "M-Pesa" : "e-Mola");

export default function AdminEncomendas() {
  const db = supabaseBrowser();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const load = () => {
    let query = db.from("orders").select("*,order_items(id,ebook_id,title,price_mt)").order("created_at", { ascending: false }).limit(500);
    if (filter !== "all") query = query.eq("status", filter);
    query.then(({ data }) => setOrders((data ?? []) as Order[]));
  };
  useEffect(load, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  async function setStatus(o: Order, status: OrderStatus) {
    const extra = status === "paid" ? { paid_at: new Date().toISOString() } : {};
    const label = STATUS_LABEL[status].toLowerCase();
    const check = status === "paid" && isManual(o)
      ? `\n\nConfirme primeiro no SMS do ${methodLabel(o)} que recebeu ${formatMT(o.total_mt)}${o.provider_transaction_id ? ` com o código ${o.provider_transaction_id}` : ""}.`
      : "";
    if (!confirm(`Marcar a encomenda ${o.reference} como ${label}?${status === "paid" ? " O cliente passa a poder descarregar os PDFs." : ""}${check}`)) return;
    await db.from("orders").update({ status, ...extra }).eq("id", o.id);
    load();
  }

  const shown = orders.filter((o) => !q || `${o.reference} ${o.customer_name} ${o.email} ${o.phone}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <AdminTitle title="Encomendas" />
      <div className="mb-4 flex flex-wrap gap-3">
        <select className="field !w-auto" value={filter} onChange={(e) => setFilter(e.target.value as OrderStatus | "all")} aria-label="Filtrar por estado">
          <option value="all">Todos os estados</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <input className="field !w-72" placeholder="Pesquisar referência, nome, email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Pesquisar encomendas" />
      </div>
      <Card className="overflow-x-auto !p-0">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="text-canela"><tr><th className="p-4">Referência</th><th>Cliente</th><th>Método</th><th>Data</th><th>Total</th><th>Estado</th><th className="p-4" /></tr></thead>
          <tbody className="divide-y divide-canela/10">
            {shown.map((o) => (
              <Fragment key={o.id}>
                <tr>
                  <td className="p-4 font-mono">{o.reference}</td>
                  <td>{o.customer_name}<br /><span className="text-canela">{o.email}</span></td>
                  <td>{methodLabel(o)}{isManual(o) && " (manual)"}<br /><span className="text-canela">+{o.phone}</span></td>
                  <td>{formatDate(o.created_at)}</td>
                  <td className="font-semibold">{formatMT(o.total_mt)}</td>
                  <td><StatusBadge status={o.status} />
                    {o.status === "pending" && isManual(o) && (
                      <span className="mt-1 block text-xs text-canela">{o.provider_transaction_id ? "Código recebido, por confirmar" : "À espera do código"}</span>
                    )}
                  </td>
                  <td className="p-4 text-right"><button type="button" className="text-acafrao-600 hover:underline" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>{open === o.id ? "Fechar" : "Detalhes"}</button></td>
                </tr>
                {open === o.id && (
                  <tr className="bg-nata/60">
                    <td colSpan={7} className="p-4">
                      <ul className="mb-3 space-y-1">{o.order_items?.map((i) => <li key={i.id}>{i.title}: {formatMT(i.price_mt)}</li>)}</ul>
                      {o.provider_transaction_id && <p className="mb-3 text-canela">{isManual(o) ? "Código indicado pelo cliente" : "ID da transação"}: <span className="font-mono font-semibold text-cacau">{o.provider_transaction_id}</span></p>}
                      {isManual(o) && o.status === "pending" && (
                        <p className="mb-3 text-canela">Pagamento manual: procure no SMS do {methodLabel(o)} o valor de {formatMT(o.total_mt)} vindo de +{o.phone}{o.provider_transaction_id ? " com este código" : ""}. Só confirme depois de ver o SMS do operador, nunca apenas por uma captura de ecrã.</p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        {o.status !== "paid" && <button type="button" className="btn-outline !py-2 text-sm" onClick={() => setStatus(o, "paid")}>Confirmar pagamento manualmente</button>}
                        {o.status === "pending" && <button type="button" className="btn-outline !py-2 text-sm" onClick={() => setStatus(o, "cancelled")}>Cancelar</button>}
                        {o.status === "paid" && <button type="button" className="btn-outline !py-2 text-sm" onClick={() => setStatus(o, "refunded")}>Marcar como devolvida</button>}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-6 text-canela">Sem encomendas para mostrar.</p>}
      </Card>
    </>
  );
}
