export type Category = { slug: string; name: string; description: string; accent: string };

export const CATEGORIES: Category[] = [
  { slug: "bolos-e-sobremesas", name: "Bolos e Sobremesas", description: "Bolos caseiros, pudins e doces para festas e lanches.", accent: "#8C2F39" },
  { slug: "receitas-africanas", name: "Receitas Africanas", description: "Pratos de vários países do continente, adaptados aos mercados locais.", accent: "#A97B2C" },
  { slug: "pratos-tradicionais", name: "Pratos Tradicionais", description: "Matapa, caril, xiguinha e os clássicos da mesa moçambicana.", accent: "#E8731C" },
  { slug: "receitas-saudaveis", name: "Receitas Saudáveis", description: "Refeições equilibradas, com mais legumes e menos fritos.", accent: "#7A8B3A" },
  { slug: "receitas-economicas", name: "Receitas Económicas", description: "Comida boa para a família inteira, a pensar no orçamento.", accent: "#C95E10" },
  { slug: "bebidas-e-sumos", name: "Bebidas e Sumos", description: "Sumos naturais de malambe, maçanica, tamarindo e mais.", accent: "#D4A24C" },
];

export const categoryName = (slug: string) =>
  CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
