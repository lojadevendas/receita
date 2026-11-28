import "server-only";
import { emola } from "./emola";
import { manualNumber } from "./manual";
import { mpesa } from "./mpesa";
import type { PaymentProvider } from "./types";

export const providers: Record<PaymentProvider["id"], PaymentProvider> = { mpesa, emola };

/** A API do operador tem prioridade. Sem ela, usa o número manual, se existir. */
export const availableMethods = () =>
  Object.values(providers).map((p) => {
    const api = p.isConfigured();
    const manual = !api && Boolean(manualNumber(p.id));
    return { id: p.id, label: p.label, configured: api || manual, mode: api ? ("api" as const) : ("manual" as const) };
  });
