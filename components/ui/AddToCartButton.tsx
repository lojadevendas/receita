"use client";
import { Check, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCart, type CartItem } from "@/lib/cart";

export function AddToCartButton({ item, variant = "add", className = "" }: { item: CartItem; variant?: "add" | "buy"; className?: string }) {
  const { items, add, setOpen } = useCart();
  const router = useRouter();
  const inCart = items.some((i) => i.id === item.id);

  if (variant === "buy") {
    return (
      <button
        type="button"
        className={`btn-primary ${className}`}
        onClick={() => { add(item); setOpen(false); router.push("/checkout"); }}
      >
        Comprar agora
      </button>
    );
  }
  return (
    <button type="button" className={`btn-outline ${className}`} onClick={() => add(item)} aria-live="polite">
      {inCart ? <><Check size={18} aria-hidden /> No carrinho</> : <><ShoppingBag size={18} aria-hidden /> Adicionar ao carrinho</>}
    </button>
  );
}
