"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminTitle, Card, StatusBadge } from "@/components/admin/ui";
import { formatDate, formatMT } from "@/lib/format";
import { supabaseBrowser } from "@/lib/supabase/browser";
import type { Order } from "@/lib/types";

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    supabaseBrowser().from("orders").select("*,order_items(id,ebook_id,title,price_mt)").order("created_at", { ascending: false }).limit(2000)
      .then(({ data }) => setOrders((data ?? []) as Order[]));
  }, []);

  const stats = useMemo(() => {
    const paid = (orders ?? []).filter((o) => o.status === "paid");
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonth = paid.filter((o) => new Date(o.paid_at ?? o.created_at) >= monthStart);
    const byBook = new Map<string, { title: string; qty: number; revenue: number }>();
    paid.forEach((o) => o.order_items?.forEach((i) => {
      const cur = byBook.get(i.title) ?? { title: i.title, qty: 0, revenue: 0 };
      cur.qty += 1; cur.revenue += i.price_mt; byBook.set(i.title, cur);
    }));
    // faturação dos últimos 6 meses
    const months = Array.from({ length: 6 }).map((_, k) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + k, 1);
      const next = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      const total = paid.filter((o) => { const t = new Date(o.paid_at ?? o.created_at); return t >= d && t < next; }).reduce((s, o) => s + o.total_mt, 0);
      return { label: d.toLocaleDateString("pt-PT", { month: "short" }), total };
    });
    return {
      revenue: paid.reduce((s, o) => s + o.total_mt, 0),
      monthRevenue: thisMonth.reduce((s, o) => s + o.total_mt, 0),
      paidCount: paid.length,
      pending: (orders ?? []).filter((o) => o.status === "pending").length,
      top: [...byBook.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
      months,
    };
  }, [orders]);

  if (!orders) return <p className="text-canela">A carregar…</p>;
  const max = Math.max(1, ...stats.months.map((m) => m.total));

  return (
    <>
      <AdminTitle title="Vendas e faturação" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card><p className="text-sm text-canela">Faturação total</p><p className="mt-1 font-display text-3xl">{formatMT(stats.revenue)}</p></Card>
        <Card><p className="text-sm text-canela">Este mês</p><p className="mt-1 font-display text-3xl">{formatMT(stats.monthRevenue)}</p></Card>
        <Card><p className="text-sm text-canela">Encomendas pagas</p><p className="mt-1 font-display text-3xl">{stats.paidCount}</p></Card>
        <Card><p className="text-sm text-canela">Pagamentos pendentes</p><p className="mt-1 font-display text-3xl">{stats.pending}</p></Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <h2 className="text-2xl">Faturação dos últimos 6 meses</h2>
          <div className="mt-6 flex h-48 items-end gap-3" role="img" aria-label="Gráfico de barras da faturação mensal">
            {stats.months.map((m) => (
              <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs text-canela">{m.total ? formatMT(m.total) : ""}</span>
                <div className="w-full rounded-t-lg bg-acafrao" style={{ height: `${(m.total / max) * 100}%`, minHeight: 2 }} />
                <span className="text-xs capitalize text-canela">{m.label}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="text-2xl">eBooks mais vendidos</h2>
          {stats.top.length === 0 ? <p className="mt-4 text-canela">Ainda sem vendas.</p> : (
            <ol className="mt-4 space-y-3">
              {stats.top.map((t) => (
                <li key={t.title} className="flex justify-between gap-4"><span>{t.title} <span className="text-canela">({t.qty})</span></span><span className="font-semibold">{formatMT(t.revenue)}</span></li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <Card className="mt-6 overflow-x-auto">
        <div className="flex items-center justify-between"><h2 className="text-2xl">Últimas encomendas</h2><Link href="/admin/encomendas" className="text-sm font-semibold text-acafrao-600">Ver todas</Link></div>
        <table className="mt-4 w-full min-w-[560px] text-left text-sm">
          <thead className="text-canela"><tr><th className="py-2">Referência</th><th>Cliente</th><th>Data</th><th>Total</th><th>Estado</th></tr></thead>
          <tbody className="divide-y divide-canela/10">
            {orders.slice(0, 8).map((o) => (
              <tr key={o.id}><td className="py-3 font-mono">{o.reference}</td><td>{o.customer_name}</td><td>{formatDate(o.created_at)}</td><td>{formatMT(o.total_mt)}</td><td><StatusBadge status={o.status} /></td></tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
