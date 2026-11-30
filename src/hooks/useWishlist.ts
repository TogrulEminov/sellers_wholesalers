"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db";
import type { WishlistItemRecord } from "@/db/types";
import { getWishlistItems, getWishlistCount } from "@/repositories/wishlistRepository";

export type WishlistSort = "newest" | "price-asc" | "price-desc" | "name-asc";

export function useWishlistItems(): WishlistItemRecord[] | undefined {
  return useLiveQuery(() => getWishlistItems(), []);
}

export function useWishlistCount(): number {
  const count = useLiveQuery(() => getWishlistCount(), []);
  return count ?? 0;
}

export function useIsInWishlist(productId: string): boolean {
  const item = useLiveQuery(
    () => (typeof window === "undefined" ? undefined : db.wishlistItems.get(productId)),
    [productId],
  );
  return Boolean(item);
}
