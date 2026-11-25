import { ContactForm } from "@/components/sections/ContactForm";
import { NewsletterForm } from "@/components/sections/NewsletterForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { WHATSAPP_NUMBER } from "@/lib/env";

export const metadata = { title: "Contactos" };

export default function ContactosPage() {
  return (
    <>
      <PageHeader title="Contactos" text="Respondemos a mensagens em até 24 horas úteis." />
      <section className="container-cb grid gap-14 py-20 lg:grid-cols-[1fr_1.5fr]">
        <div className="space-y-10">
          {WHATSAPP_NUMBER && (
            <div>
              <h2 className="text-2xl">WhatsApp</h2>
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-lg text-acafrao-600 underline-offset-4 hover:underline">+{WHATSAPP_NUMBER}</a>
            </div>
          )}
          <div>
            <h2 className="text-2xl">Newsletter</h2>
            <p className="mt-2 text-canela">Lançamentos e uma receita grátis por mês.</p>
            <NewsletterForm />
          </div>
        </div>
        <div>
          <h2 className="mb-6 text-2xl">Envie-nos uma mensagem</h2>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
