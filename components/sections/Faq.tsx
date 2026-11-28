const QUESTIONS = [
  { q: "Como recebo o eBook depois de pagar?", a: "Depois de confirmar o pagamento no telemóvel, é levado para a página da sua encomenda, onde aparece o botão para descarregar o PDF. Guarde o link dessa página: pode voltar a ela quando quiser para gerar um novo download." },
  { q: "Que métodos de pagamento aceitam?", a: "M-Pesa (números Vodacom 84 e 85) e e-Mola (números Movitel 86 e 87). Envia o valor para o nosso número, indica o código da transação do SMS e recebe o eBook assim que confirmarmos o pagamento. Nunca lhe pedimos o PIN." },
  { q: "Posso ler no telemóvel?", a: "Sim. Os eBooks estão em PDF e abrem em qualquer telemóvel, tablet ou computador. Também pode imprimir." },
  { q: "O pagamento falhou. O que faço?", a: "Se o dinheiro não saiu da conta, pode tentar de novo a partir do carrinho. Se saiu e a encomenda não aparece como paga, fale connosco pelo WhatsApp com a referência da encomenda." },
  { q: "Posso partilhar o PDF com outras pessoas?", a: "O eBook é para uso pessoal. Se quiser oferecer, pode comprar outro exemplar com o email da pessoa." },
];

export function Faq() {
  return (
    <div className="divide-y divide-canela/15 border-y border-canela/15">
      {QUESTIONS.map(({ q, a }) => (
        <details key={q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left font-display text-xl sm:text-2xl">
            {q}
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-canela/20 text-acafrao transition-transform duration-300 group-open:rotate-45" aria-hidden>+</span>
          </summary>
          <p className="mt-3 max-w-[65ch] leading-relaxed text-canela">{a}</p>
        </details>
      ))}
    </div>
  );
}
