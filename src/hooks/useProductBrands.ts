import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";

export interface ProductBrandOption {
  name: string;
  label: string;
}

export function useProductBrands(): ProductBrandOption[] | undefined {
  return useLiveQuery(async () => {
    const products = await db.products.toArray();
    const names = new Set<string>();
    for (const product of products) {
      if (product.brand) names.add(product.brand);
    }
    return Array.from(names)
      .sort((a, b) => a.localeCompare(b))
      .map((name) => ({ name, label: name }));
  }, []);
}

export function useProductCountsByBrand(): Record<string, number> | undefined {
  return useLiveQuery(async () => {
    const products = await db.products.toArray();
    const counts: Record<string, number> = {};
    for (const product of products) {
      if (!product.brand) continue;
      counts[product.brand] = (counts[product.brand] ?? 0) + 1;
    }
    return counts;
  }, []);
}
