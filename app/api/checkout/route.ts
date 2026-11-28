import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseConfigured } from "@/lib/env";
import { normalizeMzPhone } from "@/lib/format";
import { markOrderFailed, markOrderPaid } from "@/lib/orders";
import { providers } from "@/lib/payments";
import { manualNumber } from "@/lib/payments/manual";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { supabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 120;

const schema = z.object({
  items: z.array(z.string().uuid()).min(1).max(50),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(9).max(20),
  method: z.enum(["mpesa", "emola"]),
});

const makeReference = () => "CB" + randomBytes(6).toString("hex").toUpperCase().slice(0, 10);

export async function POST(req: Request) {
  if (!rateLimit(`checkout:${clientIp(req)}`, 5)) {
    return NextResponse.json({ error: "Demasiadas tentativas. Aguarde um minuto e tente de novo." }, { status: 429 });
  }
  if (!supabaseConfigured || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "A loja ainda não está ligada à base de dados. Configure o Supabase no ficheiro .env." }, { status: 503 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Verifique os dados do formulário." }, { status: 400 });
  const { items, name, email, method } = parsed.data;

  const phone = normalizeMzPhone(parsed.data.phone);
  if (!phone) return NextResponse.json({ error: "Indique um número moçambicano válido, por exemplo 84 123 4567." }, { status: 400 });
  if (method === "mpesa" && !/^2588[45]/.test(phone)) {
    return NextResponse.json({ error: "O M-Pesa funciona com números Vodacom (84 ou 85)." }, { status: 400 });
  }
  if (method === "emola" && !/^2588[67]/.test(phone)) {
    return NextResponse.json({ error: "O e-Mola funciona com números Movitel (86 ou 87)." }, { status: 400 });
  }

  const provider = providers[method];
  const useApi = provider.isConfigured();
  const payTo = useApi ? null : manualNumber(method);
  if (!useApi && !payTo) {
    return NextResponse.json({ error: `O pagamento por ${provider.label} ainda não está ativo. Escolha outro método ou contacte-nos pelo WhatsApp.` }, { status: 503 });
  }

  const db = supabaseAdmin();

  // Preços vêm sempre da base de dados, nunca do browser.
  const { data: ebooks, error: ebErr } = await db.from("ebooks").select("id,title,price_mt").in("id", items).eq("is_published", true);
  if (ebErr || !ebooks?.length || ebooks.length !== new Set(items).size) {
    return NextResponse.json({ error: "Um dos eBooks do carrinho já não está disponível. Atualize o carrinho." }, { status: 409 });
  }
  const total = ebooks.reduce((s, e) => s + e.price_mt, 0);

  const { data: customer } = await db
    .from("customers")
    .upsert({ email: email.toLowerCase(), name, phone }, { onConflict: "email" })
    .select("id")
    .single();

  const reference = makeReference();
  const accessToken = randomBytes(24).toString("hex");
  const { data: order, error: orderErr } = await db
    .from("orders")
    .insert({
      reference,
      customer_id: customer?.id ?? null,
      customer_name: name,
      email: email.toLowerCase(),
      phone,
      total_mt: total,
      payment_method: method,
      access_token: accessToken,
      provider_response: payTo ? { mode: "manual", pay_to: payTo } : null,
    })
    .select("id")
    .single();
  if (orderErr || !order) return NextResponse.json({ error: "Não foi possível criar a encomenda. Tente de novo." }, { status: 500 });

  await db.from("order_items").insert(ebooks.map((e) => ({ order_id: order.id, ebook_id: e.id, title: e.title, price_mt: e.price_mt })));

  // Pagamento manual: a página da encomenda mostra para onde enviar o dinheiro.
  if (!useApi) return NextResponse.json({ orderId: order.id, token: accessToken, status: "pending" });

  try {
    const result = await provider.charge({ orderId: order.id, reference, amount: total, phone });
    if (result.status === "paid") {
      await markOrderPaid(order.id, result.transactionId, result.raw);
      return NextResponse.json({ orderId: order.id, token: accessToken, status: "paid" });
    }
    if (result.status === "pending") {
      await db.from("orders").update({ provider_transaction_id: result.transactionId ?? null, provider_response: result.raw }).eq("id", order.id);
      return NextResponse.json({ orderId: order.id, token: accessToken, status: "pending", message: result.message });
    }
    await markOrderFailed(order.id, result.raw);
    return NextResponse.json({ orderId: order.id, token: accessToken, status: "failed", error: result.message }, { status: 402 });
  } catch (e) {
    await markOrderFailed(order.id, { error: String(e) });
    return NextResponse.json({ error: "Não conseguimos contactar o serviço de pagamento. Tente de novo dentro de alguns minutos." }, { status: 502 });
  }
}
