import Dexie, { type Table } from "dexie";
import type { CartItemRecord, WishlistItemRecord } from "./types";
 
export class SellersDB extends Dexie {
  cartItems!: Table<CartItemRecord, string>;
  wishlistItems!: Table<WishlistItemRecord, string>;

  constructor() {
    super("sellers_wholesalers_next");

    this.version(1).stores({
      cartItems: "productId, addedAt",
      wishlistItems: "productId, addedAt",
    });
  }
}

export const db = new SellersDB();
