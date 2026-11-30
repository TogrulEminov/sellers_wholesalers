import { db } from "@/db";
import type { CartItemRecord, CartItemWithProduct } from "@/db/types";
import type { ProductItem } from "@/shared/api/types";

export async function getCartItems(): Promise<CartItemWithProduct[]> {
  if (typeof window === "undefined") return [];
  const items = await db.cartItems.orderBy("addedAt").reverse().toArray();
  return items.map((item) => ({
    product: item.product,
    quantity: item.quantity,
    addedAt: item.addedAt,
  }));
}

export async function getCartItemCount(): Promise<number> {
  if (typeof window === "undefined") return 0;
  return db.cartItems.count();
}

export async function addCartItem(product: ProductItem, quantity = 1): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const existing = await db.cartItems.get(product.id);

  if (existing) {
    await db.cartItems.update(product.id, {
      quantity: existing.quantity + quantity,
      product,
    });
    return true;
  }

  const record: CartItemRecord = {
    productId: product.id,
    quantity,
    addedAt: Date.now(),
    product,
  };
  await db.cartItems.put(record);
  return true;
}

export async function updateCartItemQuantity(
  productId: string,
  quantity: number,
): Promise<void> {
  if (typeof window === "undefined") return;
  if (quantity <= 0) {
    await db.cartItems.delete(productId);
    return;
  }
  await db.cartItems.update(productId, { quantity });
}

export async function removeCartItem(productId: string): Promise<void> {
  if (typeof window === "undefined") return;
  await db.cartItems.delete(productId);
}

export async function clearCart(): Promise<void> {
  if (typeof window === "undefined") return;
  await db.cartItems.clear();
}
