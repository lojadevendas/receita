import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/server";

// Só quem comprou (encomenda paga + token da encomenda) pode deixar depoimento.
// Os depoimentos ficam pendentes até serem aprovados no painel.
const schema = z.object({
  orderId: z.string().uuid(),
  token: z.string().min(10),
  ebookId: z.string().uuid(),
  name: z.string().trim().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(800),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Escreva um comentário com pelo menos 10 caracteres e escolha uma classificação." }, { status: 400 });
  const { orderId, token, ebookId, name, rating, comment } = parsed.data;
  const db = supabaseAdmin();
  const { data: order } = await db.from("orders").select("id,status,access_token,order_items(ebook_id)").eq("id", orderId).maybeSingle();
  const ok =
    order &&
    order.status === "paid" &&
    order.access_token.length === token.length &&
    timingSafeEqual(Buffer.from(order.access_token), Buffer.from(token)) &&
    (order.order_items as { ebook_id: string }[]).some((i) => i.ebook_id === ebookId);
  if (!ok) return NextResponse.json({ error: "Só compradores deste eBook podem deixar depoimento." }, { status: 403 });
  const { error } = await db.from("reviews").insert({ order_id: orderId, ebook_id: ebookId, name, rating, comment });
  if (error) return NextResponse.json({ error: error.code === "23505" ? "Já deixou um depoimento para este eBook." : "Não foi possível gravar." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
