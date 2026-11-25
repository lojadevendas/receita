"use client";
import { useEffect, useState } from "react";
import { AdminTitle, Card } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { supabaseBrowser } from "@/lib/supabase/browser";

type Msg = { id: string; name: string; email: string; phone: string | null; message: string; is_read: boolean; created_at: string };
type Sub = { id: string; email: string; created_at: string };

export default function AdminMensagens() {
  const db = supabaseBrowser();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [subs, setSubs] = useState<Sub[]>([]);
  const load = () => {
    db.from("contact_messages").select("*").order("created_at", { ascending: false }).then(({ data }) => setMsgs((data ?? []) as Msg[]));
    db.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }).then(({ data }) => setSubs((data ?? []) as Sub[]));
  };
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const markRead = async (m: Msg) => { await db.from("contact_messages").update({ is_read: !m.is_read }).eq("id", m.id); load(); };
  const exportCsv = () => {
    const csv = "email,data\n" + subs.map((s) => `${s.email},${s.created_at}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "newsletter-chefbook.csv";
    a.click();
  };

  return (
    <>
      <AdminTitle title="Mensagens" />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          {msgs.length === 0 && <p className="text-canela">Sem mensagens do formulário de contacto.</p>}
          {msgs.map((m) => (
            <Card key={m.id} className={m.is_read ? "opacity-70" : ""}>
              <div className="flex flex-wrap justify-between gap-2 text-sm text-canela"><span className="font-semibold text-cacau">{m.name}</span><span>{formatDate(m.created_at)}</span></div>
              <p className="text-sm"><a href={`mailto:${m.email}`} className="text-acafrao-600 hover:underline">{m.email}</a>{m.phone && `, ${m.phone}`}</p>
              <p className="mt-3 whitespace-pre-line">{m.message}</p>
              <button type="button" className="mt-4 text-sm font-semibold text-canela hover:underline" onClick={() => markRead(m)}>{m.is_read ? "Marcar como não lida" : "Marcar como lida"}</button>
            </Card>
          ))}
        </div>
        <Card className="h-fit">
          <div className="flex items-center justify-between"><h2 className="text-2xl">Newsletter ({subs.length})</h2>
            {subs.length > 0 && <button type="button" onClick={exportCsv} className="text-sm font-semibold text-acafrao-600 hover:underline">Exportar CSV</button>}
          </div>
          <ul className="mt-4 max-h-[60vh] space-y-2 overflow-y-auto text-sm">
            {subs.map((s) => <li key={s.id} className="flex justify-between gap-2"><span>{s.email}</span><span className="text-canela">{new Date(s.created_at).toLocaleDateString("pt-PT")}</span></li>)}
          </ul>
        </Card>
      </div>
    </>
  );
}
