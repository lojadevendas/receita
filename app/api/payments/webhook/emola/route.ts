import { NextResponse } from "next/server";
import { markOrderFailed, markOrderPaid } from "@/lib/orders";
import { parseEmolaWebhook, verifyEmolaSignature } from "@/lib/payments/emola";
import { supabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyEmolaSignature(raw, req.headers.get("x-signature"))) {
    return NextResponse.json({ error: "assinatura inválida" }, { status: 401 });
  }
  const body = JSON.parse(raw) as Record<string, unknown>;
  const { reference, success, transactionId } = parseEmolaWebhook(body);

  const db = supabaseAdmin();
  const { data: order } = await db.from("orders").select("id,status").eq("reference", reference).eq("payment_method", "emola").maybeSingle();
  if (!order) return NextResponse.json({ error: "referência desconhecida" }, { status: 404 });

  if (success) await markOrderPaid(order.id, transactionId, body);
  else await markOrderFailed(order.id, body);
  return NextResponse.json({ ok: true });
}
