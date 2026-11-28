import "server-only";
import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
type CookieList = { name: string; value: string; options: CookieOptions }[];
import { createClient } from "@supabase/supabase-js";

/**
 * O Next.js 14 guarda em cache os fetch() do servidor. Os dados da base de dados
 * (estado das encomendas, catálogo editado no painel) têm de vir sempre frescos.
 */
const noStoreFetch: typeof fetch = (input, init) => fetch(input, { ...init, cache: "no-store" });

/** Cliente com a sessão do utilizador (respeita RLS). */
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { fetch: noStoreFetch },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list: CookieList) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* chamado a partir de um Server Component: ignorar */
        }
      },
    },
  });
}

/** Cliente com service role: só no servidor, ignora RLS. Usar apenas em rotas /api que validam os dados. */
export function supabaseAdmin() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY não configurada");
  }
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: noStoreFetch },
  });
}
