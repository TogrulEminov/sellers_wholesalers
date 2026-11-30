"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db";
import type { CartItemWithProduct } from "@/db/types";
import { getCartItems, getCartItemCount } from "@/repositories/cartRepository";

export function useCartItems(): CartItemWithProduct[] | undefined {
  return useLiveQuery(() => getCartItems(), []);
}

export function useCartItemCount(): number {
  const count = useLiveQuery(() => getCartItemCount(), []);
  return count ?? 0;
}

export function useIsInCart(productId: string): { inCart: boolean; quantity: number } {
  const item = useLiveQuery(
    () => (typeof window === "undefined" ? undefined : db.cartItems.get(productId)),
    [productId],
  );
  return {
    inCart: Boolean(item),
    quantity: item?.quantity ?? 0,
  };
}
