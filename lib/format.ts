export const formatMT = (value: number) =>
  `${new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 0 }).format(value)} MT`;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Maputo" }).format(new Date(iso));

/** Normaliza números moçambicanos para 2588XXXXXXXX. Devolve null se inválido. */
export function normalizeMzPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const local = digits.startsWith("258") ? digits.slice(3) : digits;
  return /^8[2-7]\d{7}$/.test(local) ? `258${local}` : null;
}

export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
