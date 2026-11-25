import "server-only";
import { constants, publicEncrypt } from "node:crypto";
import type { ChargeInput, ChargeResult, PaymentProvider } from "./types";

/**
 * Vodacom M-Pesa Moçambique — Open API, C2B single stage.
 * O cliente recebe um pedido USSD no telemóvel e confirma com o PIN.
 * A resposta é síncrona: output_ResponseCode "INS-0" = pagamento concluído.
 * Documentação: https://developer.mpesa.vm.co.mz/
 */
const HOSTS = { sandbox: "api.sandbox.vm.co.mz", production: "api.vm.co.mz" } as const;
const C2B_PORT = 18352;
const C2B_PATH = "/ipg/v1x/c2bPayment/singleStage/";

const MESSAGES: Record<string, string> = {
  "INS-5": "O pagamento foi cancelado no telemóvel.",
  "INS-6": "O pagamento não foi concluído.",
  "INS-9": "O pedido expirou. Tente de novo e confirme no telemóvel.",
  "INS-10": "Esta encomenda já foi enviada para pagamento.",
  "INS-2006": "Saldo insuficiente na conta M-Pesa.",
  "INS-2051": "Número M-Pesa inválido.",
};

function bearerToken(apiKey: string, publicKey: string) {
  const pem = publicKey.includes("BEGIN")
    ? publicKey
    : `-----BEGIN PUBLIC KEY-----\n${publicKey.match(/.{1,64}/g)!.join("\n")}\n-----END PUBLIC KEY-----`;
  return publicEncrypt({ key: pem, padding: constants.RSA_PKCS1_PADDING }, Buffer.from(apiKey)).toString("base64");
}

export const mpesa: PaymentProvider = {
  id: "mpesa",
  label: "M-Pesa",
  isConfigured: () =>
    Boolean(process.env.MPESA_API_KEY && process.env.MPESA_PUBLIC_KEY && process.env.MPESA_SERVICE_PROVIDER_CODE),

  async charge({ reference, amount, phone }: ChargeInput): Promise<ChargeResult> {
    const env = process.env.MPESA_ENV === "production" ? "production" : "sandbox";
    const url = `https://${HOSTS[env]}:${C2B_PORT}${C2B_PATH}`;
    const token = bearerToken(process.env.MPESA_API_KEY!, process.env.MPESA_PUBLIC_KEY!);

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        Origin: process.env.MPESA_ORIGIN ?? "developer.mpesa.vm.co.mz",
      },
      body: JSON.stringify({
        input_TransactionReference: reference,
        input_CustomerMSISDN: phone,
        input_Amount: String(amount),
        input_ThirdPartyReference: reference,
        input_ServiceProviderCode: process.env.MPESA_SERVICE_PROVIDER_CODE,
      }),
      // O pedido fica aberto enquanto o cliente confirma no telemóvel.
      signal: AbortSignal.timeout(120_000),
      cache: "no-store",
    });

    const raw = (await res.json().catch(() => ({}))) as Record<string, string>;
    if (raw.output_ResponseCode === "INS-0") {
      return { status: "paid", transactionId: raw.output_TransactionID ?? reference, raw };
    }
    return {
      status: "failed",
      raw,
      message: MESSAGES[raw.output_ResponseCode] ?? raw.output_ResponseDesc ?? "O M-Pesa não confirmou o pagamento.",
    };
  },
};
