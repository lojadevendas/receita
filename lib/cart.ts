"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = { id: string; slug: string; title: string; price_mt: number; cover_color: string; cover_url: string | null };

type CartState = {
  items: CartItem[];
  open: boolean;
  add: (item: CartItem) => void;
  remove: (id: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
};

// eBooks são digitais: cada título entra no carrinho uma única vez.
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      add: (item) => set((s) => (s.items.some((i) => i.id === item.id) ? { open: true } : { items: [...s.items, item], open: true })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "chefbook-carrinho", partialize: (s) => ({ items: s.items }) },
  ),
);

export const cartTotal = (items: CartItem[]) => items.reduce((sum, i) => sum + i.price_mt, 0);
