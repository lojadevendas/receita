"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cartTotal, useCart } from "@/lib/cart";
import { formatMT } from "@/lib/format";

type Method = { id: "mpesa" | "emola"; label: string; configured: boolean; mode?: "api" | "manual" };
const HINT: Record<Method["id"], string> = { mpesa: "Vodacom, números 84 e 85", emola: "Movitel, números 86 e 87" };

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [methods, setMethods] = useState<Method[]>([]);
  const [method, setMethod] = useState<Method["id"]>("mpesa");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    fetch("/api/payments/methods").then((r) => r.json()).then((m: Method[]) => {
      setMethods(m);
      const first = m.find((x) => x.configured);
      if (first) setMethod(first.id);
    }).catch(() => setMethods([]));
  }, []);

  const list = mounted ? items : [];
  const total = cartTotal(list);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: list.map((i) => i.id), name: f.name, email: f.email, phone: f.phone, method }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.orderId && (data.status === "paid" || data.status === "pending")) {
        clear();
        router.push(`/encomenda/${data.orderId}?t=${data.token}`);
        return;
      }
      setError(data.error ?? "O pagamento não foi concluído. Tente de novo.");
    } catch {
      setError("Sem ligação. Verifique a internet e tente de novo.");
    }
    setBusy(false);
  }

  if (mounted && list.length === 0) {
    return (
      <section className="container-cb min-h-[70vh] pt-32">
        <h1 className="text-5xl">Finalizar compra</h1>
        <p className="lead mt-6">O carrinho está vazio.</p>
        <Link href="/ebooks" className="btn-primary mt-6">Explorar eBooks</Link>
      </section>
    );
  }

  const selected = methods.find((m) => m.id === method);

  return (
    <section className="container-cb pb-20 pt-32">
      <h1 className="text-5xl">Finalizar compra</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={submit} className="space-y-8">
          <fieldset className="grid gap-4 sm:grid-cols-2" disabled={busy}>
            <legend className="mb-4 font-display text-2xl">Os seus dados</legend>
            <div className="sm:col-span-2"><label htmlFor="name" className="label">Nome completo</label><input id="name" name="name" required minLength={2} className="field" autoComplete="name" /></div>
            <div><label htmlFor="email" className="label">Email</label><input id="email" name="email" type="email" required className="field" autoComplete="email" /></div>
            <div><label htmlFor="phone" className="label">Número de onde vai pagar</label><input id="phone" name="phone" required inputMode="tel" placeholder="84 123 4567" className="field" autoComplete="tel" /></div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend className="mb-4 font-display text-2xl">Método de pagamento</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(methods.length ? methods : [{ id: "mpesa", label: "M-Pesa", configured: false }, { id: "emola", label: "e-Mola", configured: false }] as Method[]).map((m) => (
                <label key={m.id} className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 bg-white p-4 transition ${method === m.id ? "border-acafrao" : "border-transparent ring-1 ring-canela/15"} ${!m.configured ? "opacity-60" : ""}`}>
                  <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="accent-acafrao" />
                  <span>
                    <span className="block font-semibold">{m.label}</span>
                    <span className="block text-sm text-canela">{m.configured ? HINT[m.id] : "Ainda não disponível"}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}

          {selected?.configured && selected.mode === "manual" && !busy && (
            <p className="rounded-2xl bg-acafrao-100 p-5 text-sm">
              No passo seguinte mostramos o número {selected.label} para onde enviar {formatMT(total)}. Depois indica o código da transação do SMS e enviamos o eBook assim que confirmarmos o pagamento.
            </p>
          )}

          {busy && selected?.mode !== "manual" ? (
            <div role="status" className="rounded-2xl bg-acafrao-100 p-5">
              <p className="font-semibold">Confirme o pagamento no seu telemóvel.</p>
              <p className="mt-1 text-canela">Vai receber um pedido do {selected?.label ?? "operador"} para introduzir o PIN. Não feche esta página.</p>
            </div>
          ) : (
            <button type="submit" className="btn-primary w-full sm:w-auto" disabled={busy || !selected?.configured}>
              {selected?.mode === "manual" ? `Continuar para pagamento (${formatMT(total)})` : `Pagar ${formatMT(total)}`}
            </button>
          )}
          {!busy && selected && !selected.configured && (
            <p className="text-sm text-canela">Este método de pagamento ainda não está ativo. Fale connosco pelo WhatsApp para concluir a compra.</p>
          )}
        </form>

        <aside className="h-fit rounded-3xl bg-white p-8 ring-1 ring-canela/10">
          <h2 className="text-2xl">Resumo</h2>
          <ul className="mt-5 space-y-3">
            {list.map((i) => <li key={i.id} className="flex justify-between gap-4"><span>{i.title}</span><span className="shrink-0 font-semibold">{formatMT(i.price_mt)}</span></li>)}
          </ul>
          <div className="mt-5 flex items-baseline justify-between border-t border-canela/10 pt-5">
            <span className="font-semibold">Total</span><span className="font-display text-4xl">{formatMT(total)}</span>
          </div>
          <p className="mt-4 text-sm text-canela">Depois do pagamento, os PDFs ficam disponíveis na página da encomenda.</p>
        </aside>
      </div>
    </section>
  );
}
