export type ChargeInput = {
  orderId: string;
  reference: string; // alfanumérico, até 20 caracteres
  amount: number; // MT
  phone: string; // 2588XXXXXXXX
};

export type ChargeResult =
  | { status: "paid"; transactionId: string; raw: unknown }
  | { status: "pending"; transactionId?: string; raw: unknown; message: string }
  | { status: "failed"; raw: unknown; message: string };

export interface PaymentProvider {
  id: "mpesa" | "emola";
  label: string;
  isConfigured(): boolean;
  charge(input: ChargeInput): Promise<ChargeResult>;
}
