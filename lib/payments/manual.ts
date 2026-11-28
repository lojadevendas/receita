import "server-only";
import { normalizeMzPhone } from "../format";
import type { PaymentProvider } from "./types";

/**
 * Pagamento manual: o cliente envia o valor para o número da loja
 * e indica o código da transação que recebeu por SMS.
 * A loja confirma no painel depois de ver o SMS do operador.
 * Só é usado quando a API desse operador não está configurada.
 */
const ENV_KEYS: Record<PaymentProvider["id"], string> = {
  mpesa: "MPESA_MANUAL_NUMBER",
  emola: "EMOLA_MANUAL_NUMBER",
};

/** Número da loja (2588XXXXXXXX) para receber por este método, ou null. */
export function manualNumber(method: PaymentProvider["id"]): string | null {
  const raw = process.env[ENV_KEYS[method]];
  return raw ? normalizeMzPhone(raw) : null;
}

/** Nome que o cliente vê no telemóvel ao enviar o dinheiro (opcional). */
export const manualReceiverName = () => process.env.MANUAL_RECEIVER_NAME?.trim() || null;

/** Códigos de transação M-Pesa e e-Mola: letras, números, pontos e hífenes. */
export function normalizeTransactionCode(input: string): string | null {
  const code = input.trim().toUpperCase().replace(/\s+/g, "");
  return /^[A-Z0-9][A-Z0-9.\-]{5,39}$/.test(code) ? code : null;
}
