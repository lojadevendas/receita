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

/** 258841234567 → "84 123 4567" */
export function formatMzPhone(phone: string): string {
  const local = phone.replace(/\D/g, "").replace(/^258/, "");
  return local.length === 9 ? `${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}` : phone;
}

export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
