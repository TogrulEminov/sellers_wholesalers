import type { ProductItem } from "@/shared/api/types";

export interface CartItemRecord {
  productId: string;
  quantity: number;
  addedAt: number;
  product: ProductItem;
}

export interface CartItemWithProduct {
  product: ProductItem;
  quantity: number;
  addedAt: number;
}

export interface WishlistItemRecord {
  productId: string;
  addedAt: number;
  product: ProductItem;
}
