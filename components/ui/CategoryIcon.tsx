const P = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function CategoryIcon({ slug, className = "" }: { slug: string; className?: string }) {
  const svg = (children: React.ReactNode) => <svg viewBox="0 0 64 64" className={className} aria-hidden>{children}</svg>;
  switch (slug) {
    case "bolos-e-sobremesas":
      return svg(<g {...P}><path d="M12 52h40M14 52V36h36v16M18 36V26h28v10" /><path d="M14 42c4 3 8 3 12 0s8-3 12 0 8 3 12 0" /><path d="M32 26v-8" /><path d="M32 12c-2 2-2 4 0 6 2-2 2-4 0-6z" fill="currentColor" /></g>);
    case "receitas-africanas":
      return svg(<g {...P}><path d="M10 34h44a22 18 0 0 1-44 0z" /><path d="M18 34c0-4 4-6 8-6s6 2 8 0 6-2 8 2" /><path d="M24 22c-2-3 2-5 0-8M32 22c-2-3 2-5 0-8M40 22c-2-3 2-5 0-8" /><path d="M22 52h20" /></g>);
    case "pratos-tradicionais":
      return svg(<g {...P}><circle cx="32" cy="36" r="18" /><circle cx="32" cy="36" r="11" /><path d="M8 18v12a4 4 0 0 0 4 4v18M8 18v8M12 18v8M16 18v12a4 4 0 0 1-4 4" /><path d="M56 18c-4 0-6 6-6 14h6v20" /></g>);
    case "receitas-saudaveis":
      return svg(<g {...P}><path d="M32 56c-12 0-20-10-20-22 0-6 4-10 10-10 4 0 6 2 10 2s6-2 10-2c6 0 10 4 10 10 0 12-8 22-20 22z" /><path d="M32 26c0-6 2-12 8-16" /><path d="M32 22c-6-6-14-4-16 0 6 4 12 4 16 0z" /></g>);
    case "receitas-economicas":
      return svg(<g {...P}><path d="M10 30h44l-4 22H14z" /><path d="M6 30h52" /><path d="M20 30c0-10 5-16 12-16s12 6 12 16" /><circle cx="46" cy="14" r="6" /><path d="M46 11v6" /></g>);
    default:
      return svg(<g {...P}><path d="M18 18h28l-4 38H22z" /><path d="M20 30h24" /><path d="M36 18l6-10h6" /><circle cx="28" cy="42" r="2" fill="currentColor" /><circle cx="35" cy="48" r="2" fill="currentColor" /></g>);
  }
}
