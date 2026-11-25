import type { Metadata, Viewport } from "next";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SITE_URL, WHATSAPP_NUMBER } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "ChefBook | eBooks de receitas", template: "%s | ChefBook" },
  description: "Receitas deliciosas ao teu alcance! eBooks de receitas moçambicanas, africanas, doces e bebidas, em PDF, pagos por M-Pesa ou e-Mola.",
  openGraph: { type: "website", locale: "pt_MZ", siteName: "ChefBook" },
};

export const viewport: Viewport = { themeColor: "#2A1A12" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Gloock&display=swap" rel="stylesheet" />
      </head>
      <body>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Saltar para o conteúdo</a>
        <Navbar />
        <main id="conteudo">{children}</main>
        <Footer />
        <CartDrawer />
        <WhatsAppButton number={WHATSAPP_NUMBER} />
      </body>
    </html>
  );
}
