"use client";
import { Download, Star } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { WHATSAPP_NUMBER } from "@/lib/env";
import { formatDate, formatMT, formatMzPhone } from "@/lib/format";

type Manual = { payTo: string; receiverName: string | null; code: string | null };
type Data = {
  order: { id: string; reference: string; customer_name: string; email: string; total_mt: number; status: string; payment_method: string; paid_at: string | null; created_at: string; manual: Manual | null; order_items: { ebook_id: string | null; title: string; price_mt: number }[] };
  downloads: { ebookId: string | null; title: string; url: string | null }[];
};

const STATUS: Record<string, string> = {
  pending: "À espera de confirmação do pagamento",
  paid: "Pagamento confirmado",
  failed: "Pagamento não concluído",
  cancelled: "Encomenda cancelada",
  refunded: "Pagamento devolvido",
};

export default function EncomendaPage() {
  const { id } = useParams<{ id: string }>();
  const token = useSearchParams().get("t") ?? "";
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/orders/${id}?t=${encodeURIComponent(token)}`, { cache: "no-store" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setError(json.error ?? "Não foi possível carregar a encomenda.");
    else setData(json);
    return json as Data;
  }, [id, token]);

  useEffect(() => {
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      const d = await load();
      // Pagamento manual demora mais (a loja confirma à mão): verifica a cada 15 s durante 1 hora.
      const manual = Boolean(d?.order?.manual);
      if (d?.order?.status === "pending" && tries++ < (manual ? 240 : 60)) timer = setTimeout(tick, manual ? 15000 : 5000);
    };
    tick();
    return () => clearTimeout(timer);
  }, [load]);

  if (error) return <Shell><p className="lead">{error}</p><Link href="/" className="btn-primary mt-6">Voltar ao início</Link></Shell>;
  if (!data) return <Shell><p className="lead">A carregar a encomenda…</p></Shell>;

  const { order, downloads } = data;
  const paid = order.status === "paid";

  return (
    <Shell>
      <p className={`inline-block rounded-full px-4 py-1.5 text-sm font-semibold ${paid ? "bg-green-100 text-green-900" : order.status === "pending" ? "bg-acafrao-100 text-acafrao-600" : "bg-red-100 text-red-900"}`}>
        {STATUS[order.status] ?? order.status}
      </p>
      <h1 className="mt-4 text-5xl">{paid ? `Obrigado, ${order.customer_name.split(" ")[0]}!` : "A sua encomenda"}</h1>
      <p className="mt-3 text-canela">Referência {order.reference}, feita a {formatDate(order.created_at)}. Total {formatMT(order.total_mt)}.</p>

      {order.status === "pending" && (order.manual
        ? <ManualPayment order={order} manual={order.manual} token={token} onSent={load} />
        : <p className="mt-6 rounded-2xl bg-acafrao-100 p-5">Confirme o pagamento no seu telemóvel. Esta página atualiza sozinha.</p>)}
      {order.status === "failed" && (
        <div className="mt-6 rounded-2xl bg-red-50 p-5 text-red-900">
          O pagamento não foi confirmado. Se o dinheiro saiu da sua conta, envie-nos a referência {order.reference} pelo WhatsApp.
          <div className="mt-4"><Link href="/ebooks" className="btn-primary">Voltar à loja</Link></div>
        </div>
      )}

      {paid && (
        <>
          <h2 className="mt-12 text-3xl">Os seus eBooks</h2>
          <p className="mt-2 text-canela">Guarde o endereço desta página. Os links de download são renovados sempre que a abrir.</p>
          <ul className="mt-6 divide-y divide-canela/10 border-y border-canela/10">
            {downloads.map((d) => (
              <li key={d.title} className="flex flex-wrap items-center justify-between gap-4 py-5">
                <span className="font-display text-2xl">{d.title}</span>
                {d.url ? (
                  <a href={d.url} className="btn-primary"><Download size={18} aria-hidden /> Descarregar PDF</a>
                ) : (
                  <span className="text-sm text-canela">O PDF está a ser preparado. Contacte-nos se não aparecer em breve.</span>
                )}
              </li>
            ))}
          </ul>
          <h2 className="mt-14 text-3xl">Deixe a sua opinião</h2>
          <div className="mt-6 space-y-6">
            {order.order_items.filter((i) => i.ebook_id).map((i) => <ReviewForm key={i.ebook_id} orderId={order.id} token={token} ebookId={i.ebook_id!} title={i.title} name={order.customer_name} />)}
          </div>
        </>
      )}
    </Shell>
  );
}

function ManualPayment({ order, manual, token, onSent }: { order: Data["order"]; manual: Manual; token: string; onSent: () => Promise<unknown> }) {
  const label = order.payment_method === "emola" ? "e-Mola" : "M-Pesa";
  const [state, setState] = useState<{ kind: "idle" | "sending" | "error"; msg?: string }>({ kind: "idle" });
  const [editing, setEditing] = useState(!manual.code);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState({ kind: "sending" });
    const res = await fetch(`/api/orders/${order.id}/proof`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, code: new FormData(e.currentTarget).get("code") }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ kind: "error", msg: d.error ?? "Não foi possível enviar o código." });
    await onSent();
    setEditing(false);
    setState({ kind: "idle" });
  }

  const waText = encodeURIComponent(
    `Olá ChefBook! Paguei a encomenda ${order.reference} (${formatMT(order.total_mt)}) por ${label}.` +
    (manual.code ? ` Código da transação: ${manual.code}.` : "") + " Envio o comprovativo em anexo.",
  );

  return (
    <div className="mt-6 space-y-6">
      <ol className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-canela/10">
        <li>
          <p className="text-sm font-semibold text-canela">1. Envie o pagamento por {label}</p>
          <p className="mt-1 font-display text-4xl">{formatMzPhone(manual.payTo)}</p>
          <p className="mt-1">Valor: <strong>{formatMT(order.total_mt)}</strong>{manual.receiverName && <> · em nome de <strong>{manual.receiverName}</strong></>}</p>
          <p className="mt-1 text-sm text-canela">Confirme o nome que aparece no telemóvel antes de introduzir o PIN. Nunca lhe pedimos o PIN.</p>
        </li>
        <li>
          <p className="text-sm font-semibold text-canela">2. Indique o código da transação do SMS de confirmação</p>
          {editing ? (
            <form onSubmit={submit} className="mt-2 flex flex-wrap gap-3">
              <label htmlFor="code" className="sr-only">Código da transação</label>
              <input id="code" name="code" required minLength={6} maxLength={40} defaultValue={manual.code ?? ""} placeholder="Ex.: 9K7XB2ABCD" autoCapitalize="characters" className="field !w-auto flex-1 font-mono uppercase" />
              <button type="submit" className="btn-primary" disabled={state.kind === "sending"}>{state.kind === "sending" ? "A enviar…" : "Enviar código"}</button>
              {state.kind === "error" && <p role="alert" className="w-full text-red-700">{state.msg}</p>}
            </form>
          ) : (
            <p className="mt-2">Código enviado: <span className="font-mono font-semibold">{manual.code}</span>{" "}
              <button type="button" className="text-sm text-acafrao-600 underline" onClick={() => setEditing(true)}>corrigir</button></p>
          )}
        </li>
        {WHATSAPP_NUMBER && (
          <li>
            <p className="text-sm font-semibold text-canela">3. Envie o comprovativo pelo WhatsApp (opcional, acelera a confirmação)</p>
            <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="btn-outline mt-2">Enviar comprovativo no WhatsApp</a>
          </li>
        )}
      </ol>
      <p className="rounded-2xl bg-acafrao-100 p-5">
        {manual.code
          ? "Recebemos o código. Assim que confirmarmos o pagamento, os PDFs aparecem nesta página. Ela atualiza sozinha."
          : "Depois de pagar, indique o código acima para confirmarmos o pagamento."}
        {" "}Guarde o endereço desta página para voltar mais tarde.
      </p>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <section className="container-cb min-h-[70vh] max-w-3xl pb-20 pt-32">{children}</section>;
}

function ReviewForm({ orderId, token, ebookId, title, name }: { orderId: string; token: string; ebookId: string; title: string; name: string }) {
  const [rating, setRating] = useState(5);
  const [state, setState] = useState<{ kind: "idle" | "sending" | "ok" | "error"; msg?: string }>({ kind: "idle" });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState({ kind: "sending" });
    const res = await fetch("/api/reviews", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, token, ebookId, rating, name: f.get("name"), comment: f.get("comment") }),
    });
    const d = await res.json().catch(() => ({}));
    setState(res.ok ? { kind: "ok", msg: "Obrigado! O depoimento será publicado depois de revisto." } : { kind: "error", msg: d.error });
  }

  if (state.kind === "ok") return <p className="rounded-2xl bg-green-50 p-5 text-green-900">{title}: {state.msg}</p>;
  return (
    <form onSubmit={submit} className="rounded-3xl bg-white p-6 ring-1 ring-canela/10">
      <p className="font-display text-xl">{title}</p>
      <div className="mt-3 flex gap-1" role="radiogroup" aria-label="Classificação">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} estrelas`} onClick={() => setRating(n)} className="text-ouro">
            <Star size={26} fill={n <= rating ? "currentColor" : "none"} aria-hidden />
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3">
        <label className="sr-only" htmlFor={`n-${ebookId}`}>Nome a mostrar</label>
        <input id={`n-${ebookId}`} name="name" defaultValue={name} required minLength={2} className="field" />
        <label className="sr-only" htmlFor={`c-${ebookId}`}>Comentário</label>
        <textarea id={`c-${ebookId}`} name="comment" required minLength={10} rows={3} placeholder="O que achou das receitas?" className="field" />
      </div>
      <div className="mt-4 flex items-center gap-4">
        <button type="submit" className="btn-outline" disabled={state.kind === "sending"}>Enviar opinião</button>
        {state.kind === "error" && <p role="alert" className="text-red-700">{state.msg}</p>}
      </div>
    </form>
  );
}
