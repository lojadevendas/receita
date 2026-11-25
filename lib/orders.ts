import "server-only";
import { supabaseAdmin } from "./supabase/server";

export async function markOrderPaid(orderId: string, transactionId: string | undefined, raw: unknown) {
  const db = supabaseAdmin();
  const { error } = await db
    .from("orders")
    .update({ status: "paid", paid_at: new Date().toISOString(), provider_transaction_id: transactionId ?? null, provider_response: raw })
    .eq("id", orderId)
    .eq("status", "pending");
  if (error) throw new Error(error.message);
}

export async function markOrderFailed(orderId: string, raw: unknown) {
  await supabaseAdmin().from("orders").update({ status: "failed", provider_response: raw }).eq("id", orderId).eq("status", "pending");
}

/** URLs assinados (1 hora) para os PDFs de uma encomenda paga. */
export async function signedDownloads(orderId: string) {
  const db = supabaseAdmin();
  const { data: items } = await db.from("order_items").select("ebook_id,title,ebooks(pdf_path)").eq("order_id", orderId);
  const out: { ebookId: string | null; title: string; url: string | null }[] = [];
  for (const it of (items ?? []) as unknown as { ebook_id: string | null; title: string; ebooks: { pdf_path: string | null } | null }[]) {
    const path = it.ebooks?.pdf_path;
    let url: string | null = null;
    if (path) {
      const { data } = await db.storage.from("ebooks-pdf").createSignedUrl(path, 3600, { download: `${it.title}.pdf` });
      url = data?.signedUrl ?? null;
    }
    out.push({ ebookId: it.ebook_id, title: it.title, url });
  }
  return out;
}
