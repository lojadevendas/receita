import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "../env";
import type { ChargeInput, ChargeResult, PaymentProvider } from "./types";

/**
 * e-Mola (Movitel).
 * A Movitel disponibiliza a API de comerciante mediante contrato, e muitos
 * negócios usam um agregador. Este adaptador segue o padrão assíncrono comum:
 *   1. POST para EMOLA_API_URL inicia o pedido de pagamento (push USSD ao cliente);
 *   2. o gateway notifica /api/payments/webhook/emola quando o cliente confirma.
 * Ajuste os nomes dos campos em `charge` e em `parseWebhook` à documentação do contrato.
 */
export const emola: PaymentProvider = {
  id: "emola",
  label: "e-Mola",
  isConfigured: () =>
    Boolean(process.env.EMOLA_API_URL && process.env.EMOLA_API_KEY && process.env.EMOLA_MERCHANT_CODE && process.env.EMOLA_WEBHOOK_SECRET),

  async charge({ reference, amount, phone }: ChargeInput): Promise<ChargeResult> {
    const res = await fetch(process.env.EMOLA_API_URL!, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.EMOLA_API_KEY}` },
      body: JSON.stringify({
        merchant_code: process.env.EMOLA_MERCHANT_CODE,
        amount,
        currency: "MZN",
        msisdn: phone,
        reference,
        callback_url: `${SITE_URL}/api/payments/webhook/emola`,
      }),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
    const raw = (await res.json().catch(() => ({}))) as Record<string, string>;
    if (!res.ok) return { status: "failed", raw, message: raw.message ?? "O e-Mola recusou o pedido de pagamento." };
    return {
      status: "pending",
      transactionId: raw.transaction_id,
      raw,
      message: "Confirme o pagamento no seu telemóvel e-Mola.",
    };
  },
};

/** Valida a assinatura HMAC-SHA256 (hex) enviada no cabeçalho x-signature. */
export function verifyEmolaSignature(rawBody: string, signature: string | null) {
  const secret = process.env.EMOLA_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function parseEmolaWebhook(body: Record<string, unknown>) {
  return {
    reference: String(body.reference ?? ""),
    success: body.status === "success" || body.status === "SUCCESS",
    transactionId: body.transaction_id ? String(body.transaction_id) : undefined,
  };
}
