import { Download, Smartphone, ShieldCheck, ChefHat } from "lucide-react";

const ITEMS = [
  { icon: Download, title: "Recebe o PDF na hora", text: "Assim que o pagamento é confirmado, a página da encomenda mostra o botão para descarregar." },
  { icon: Smartphone, title: "Lê em qualquer ecrã", text: "Telemóvel, tablet ou computador. Também pode imprimir as receitas que mais usa." },
  { icon: ShieldCheck, title: "Pagamento local", text: "M-Pesa e e-Mola, com confirmação no seu telemóvel. Não guardamos o seu PIN." },
  { icon: ChefHat, title: "Receitas testadas", text: "Medidas de cozinha comuns, tempos de preparação e substituições de ingredientes." },
];

export function Advantages() {
  return (
    <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {ITEMS.map(({ icon: Icon, title, text }) => (
        <div key={title}>
          <Icon className="h-8 w-8 text-acafrao" strokeWidth={1.6} aria-hidden />
          <h3 className="mt-4 text-2xl">{title}</h3>
          <p className="mt-2 leading-relaxed text-canela">{text}</p>
        </div>
      ))}
    </div>
  );
}
