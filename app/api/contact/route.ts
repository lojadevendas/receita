import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseConfigured } from "@/lib/env";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { supabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(), // campo-armadilha anti-spam
});

export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientIp(req)}`, 5)) return NextResponse.json({ error: "Aguarde um minuto antes de enviar outra mensagem." }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Preencha o nome, um email válido e uma mensagem com pelo menos 10 caracteres." }, { status: 400 });
  if (!supabaseConfigured) return NextResponse.json({ error: "Formulário ainda não ligado à base de dados." }, { status: 503 });
  const { website: _hp, ...row } = parsed.data;
  const { error } = await supabaseAdmin().from("contact_messages").insert({ ...row, phone: row.phone || null });
  if (error) return NextResponse.json({ error: "Não foi possível enviar. Tente de novo." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
