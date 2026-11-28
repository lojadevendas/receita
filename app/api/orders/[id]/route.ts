import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { supabaseConfigured } from "@/lib/env";
import { signedDownloads } from "@/lib/orders";
import { manualReceiverName } from "@/lib/payments/manual";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const params = await ctx.params;
  if (!supabaseConfigured) return NextResponse.json({ error: "Base de dados não configurada." }, { status: 503 });
  const token = new URL(req.url).searchParams.get("t") ?? "";
  const db = supabaseAdmin();
  const { data: order } = await db
    .from("orders")
    .select("id,reference,customer_name,email,total_mt,status,payment_method,paid_at,created_at,access_token,provider_transaction_id,provider_response,order_items(ebook_id,title,price_mt)")
    .eq("id", params.id)
    .maybeSingle();

  if (!order || !same(order.access_token, token)) {
    return NextResponse.json({ error: "Encomenda não encontrada." }, { status: 404 });
  }
  const { access_token: _t, provider_transaction_id: txid, provider_response: pr, ...publicOrder } = order;
  const resp = pr as { mode?: string; pay_to?: string } | null;
  const manual = resp?.mode === "manual" && resp.pay_to
    ? { payTo: resp.pay_to, receiverName: manualReceiverName(), code: (txid as string | null) ?? null }
    : null;
  const downloads = order.status === "paid" ? await signedDownloads(order.id) : [];
  return NextResponse.json({ order: { ...publicOrder, manual }, downloads });
}
