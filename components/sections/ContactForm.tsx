"use client";
import { useState } from "react";

export function ContactForm() {
  const [state, setState] = useState<{ kind: "idle" | "sending" | "ok" | "error"; msg?: string }>({ kind: "idle" });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setState({ kind: "sending" });
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setState({ kind: "ok", msg: "Mensagem enviada. Respondemos em até 24 horas úteis." }); form.reset(); }
    else setState({ kind: "error", msg: data.error ?? "Não foi possível enviar a mensagem." });
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div><label htmlFor="c-name" className="label">Nome</label><input id="c-name" name="name" required minLength={2} className="field" autoComplete="name" /></div>
      <div><label htmlFor="c-email" className="label">Email</label><input id="c-email" name="email" type="email" required className="field" autoComplete="email" /></div>
      <div className="sm:col-span-2"><label htmlFor="c-phone" className="label">Telefone (opcional)</label><input id="c-phone" name="phone" className="field" autoComplete="tel" inputMode="tel" /></div>
      <div className="sm:col-span-2"><label htmlFor="c-msg" className="label">Mensagem</label><textarea id="c-msg" name="message" required minLength={10} rows={5} className="field resize-y" /></div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className="btn-primary" disabled={state.kind === "sending"}>{state.kind === "sending" ? "A enviar…" : "Enviar mensagem"}</button>
        {state.msg && <p role="status" className={state.kind === "error" ? "text-red-700" : "text-green-800"}>{state.msg}</p>}
      </div>
    </form>
  );
}
