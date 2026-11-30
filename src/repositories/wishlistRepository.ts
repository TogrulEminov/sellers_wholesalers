import { db } from "@/db";
import type { WishlistItemRecord } from "@/db/types";
import type { ProductItem } from "@/shared/api/types";

export async function getWishlistItems(): Promise<WishlistItemRecord[]> {
  if (typeof window === "undefined") return [];
  return db.wishlistItems.orderBy("addedAt").reverse().toArray();
}

export async function getWishlistCount(): Promise<number> {
  if (typeof window === "undefined") return 0;
  return db.wishlistItems.count();
}

export async function isProductInWishlist(productId: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const item = await db.wishlistItems.get(productId);
  return Boolean(item);
}

export async function addToWishlistDb(product: ProductItem): Promise<void> {
  if (typeof window === "undefined") return;
  const record: WishlistItemRecord = {
    productId: product.id,
    addedAt: Date.now(),
    product,
  };
  await db.wishlistItems.put(record);
}

export async function removeFromWishlistDb(productId: string): Promise<void> {
  if (typeof window === "undefined") return;
  await db.wishlistItems.delete(productId);
}

export async function toggleWishlistDb(product: ProductItem): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const exists = await db.wishlistItems.get(product.id);
  if (exists) {
    await db.wishlistItems.delete(product.id);
    return false;
  }
  await addToWishlistDb(product);
  return true;
}

export async function clearWishlistDb(): Promise<void> {
  if (typeof window === "undefined") return;
  await db.wishlistItems.clear();
}
