"use client";
import { useState } from "react";

export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<{ kind: "idle" | "sending" | "ok" | "error"; msg?: string }>({ kind: "idle" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "sending" });
    const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setState({ kind: "ok", msg: "Subscrição feita. Até breve!" }); setEmail(""); }
    else setState({ kind: "error", msg: data.error ?? "Não foi possível subscrever." });
  }

  return (
    <form onSubmit={submit} className="mt-4">
      <div className="flex gap-2">
        <label htmlFor={`nl-${tone}`} className="sr-only">Email</label>
        <input id={`nl-${tone}`} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="o-seu@email.com"
          className={tone === "dark" ? "w-full rounded-full border border-nata/20 bg-white/5 px-4 py-3 text-nata placeholder:text-nata/40 focus:border-acafrao focus:outline-none" : "field !rounded-full"} />
        <button type="submit" disabled={state.kind === "sending"} className="btn-primary shrink-0 !px-5">
          {state.kind === "sending" ? "A enviar…" : "Subscrever"}
        </button>
      </div>
      {state.msg && <p role="status" className={`mt-2 text-sm ${state.kind === "error" ? "text-red-400" : "text-ouro-300"}`}>{state.msg}</p>}
    </form>
  );
}
