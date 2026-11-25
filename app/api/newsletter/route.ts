import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseConfigured } from "@/lib/env";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function POST(req: Request) {
  if (!rateLimit(`news:${clientIp(req)}`, 5)) return NextResponse.json({ error: "Aguarde um minuto e tente de novo." }, { status: 429 });
  const parsed = z.object({ email: z.string().trim().email().max(200) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Indique um email válido." }, { status: 400 });
  if (!supabaseConfigured) return NextResponse.json({ error: "Newsletter ainda não ligada à base de dados." }, { status: 503 });
  const { error } = await supabaseAdmin()
    .from("newsletter_subscribers")
    .upsert({ email: parsed.data.email.toLowerCase() }, { onConflict: "email", ignoreDuplicates: true });
  if (error) return NextResponse.json({ error: "Não foi possível subscrever. Tente de novo." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
