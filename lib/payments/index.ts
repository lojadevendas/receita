import "server-only";
import { emola } from "./emola";
import { mpesa } from "./mpesa";
import type { PaymentProvider } from "./types";

export const providers: Record<PaymentProvider["id"], PaymentProvider> = { mpesa, emola };

export const availableMethods = () =>
  Object.values(providers).map((p) => ({ id: p.id, label: p.label, configured: p.isConfigured() }));
