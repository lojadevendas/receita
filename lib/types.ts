export type Ebook = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  short_description: string;
  description: string;
  category: string;
  price_mt: number;
  recipes_count: number;
  pages: number;
  contents: string[];
  benefits: string[];
  cover_url: string | null;
  cover_color: string;
  pdf_path: string | null;
  is_published: boolean;
  is_featured: boolean;
  created_at?: string;
};

export type OrderStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";
export type PaymentMethod = "mpesa" | "emola";

export type Order = {
  id: string;
  reference: string;
  customer_id: string | null;
  customer_name: string;
  email: string;
  phone: string;
  total_mt: number;
  status: OrderStatus;
  payment_method: PaymentMethod;
  provider_transaction_id: string | null;
  provider_response?: { mode?: string; pay_to?: string } | null;
  paid_at: string | null;
  created_at: string;
  order_items?: { id: string; ebook_id: string | null; title: string; price_mt: number }[];
};

export type Review = {
  id: string;
  ebook_id: string | null;
  name: string;
  rating: number;
  comment: string;
  approved: boolean;
  created_at: string;
};
