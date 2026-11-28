import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseConfigured } from "@/lib/env";
import { normalizeTransactionCode } from "@/lib/payments/manual";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const schema = z.object({ token: z.string().min(10).max(100), code: z.string().max(60) });

/** O cliente indica o código da transação de um pagamento manual. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const params = await ctx.params;
  if (!rateLimit(`proof:${clientIp(req)}`, 10)) {
    return NextResponse.json({ error: "Demasiadas tentativas. Aguarde um minuto." }, { status: 429 });
  }
  if (!supabaseConfigured) return NextResponse.json({ error: "Base de dados não configurada." }, { status: 503 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  const code = normalizeTransactionCode(parsed.data.code);
  if (!code) return NextResponse.json({ error: "Escreva o código da transação tal como aparece no SMS de confirmação." }, { status: 400 });

  const db = supabaseAdmin();
  const { data: order } = await db.from("orders").select("id,status,access_token,provider_response").eq("id", params.id).maybeSingle();
  if (!order || !same(order.access_token, parsed.data.token)) {
    return NextResponse.json({ error: "Encomenda não encontrada." }, { status: 404 });
  }
  if ((order.provider_response as { mode?: string } | null)?.mode !== "manual") {
    return NextResponse.json({ error: "Esta encomenda não usa pagamento manual." }, { status: 400 });
  }
  if (order.status !== "pending") {
    return NextResponse.json({ error: "Esta encomenda já não está à espera de pagamento." }, { status: 409 });
  }

  const { error } = await db.from("orders").update({ provider_transaction_id: code }).eq("id", order.id).eq("status", "pending");
  if (error?.code === "23505") {
    return NextResponse.json({ error: "Este código já foi usado noutra encomenda. Verifique o SMS ou fale connosco pelo WhatsApp." }, { status: 409 });
  }
  if (error) return NextResponse.json({ error: "Não foi possível guardar o código. Tente de novo." }, { status: 500 });
  return NextResponse.json({ ok: true, code });
}
