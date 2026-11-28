import { notFound } from "next/navigation";
import { EbookForm } from "@/components/admin/EbookForm";
import { AdminTitle } from "@/components/admin/ui";
import { supabaseServer } from "@/lib/supabase/server";
import type { Ebook } from "@/lib/types";

export default async function EditarEbook({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data } = await (await supabaseServer()).from("ebooks").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (<><AdminTitle title={`Editar: ${data.title}`} /><EbookForm initial={data as Ebook} /></>);
}
