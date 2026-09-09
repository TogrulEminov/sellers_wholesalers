import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import type { ProductRecord } from "../db/types";
import { ALL_GROUPS } from "../data/searchParams";
import { productMatchesGroup } from "../data/groupLabels";
import { productMatchesFeature } from "../data/productFeatures";
import { productMatchesQuery } from "../repositories/productRepository";

export function useProducts(
  groups: string[],
  brands: string[],
  features: string[] = [],
): ProductRecord[] | undefined {
  return useLiveQuery(async () => {
    const products = await db.products.toArray();
    return products.filter((product) => {
      const matchesGroup =
        groups.length === 0 ||
        groups.some((group) => productMatchesGroup(product.group, group));
      const matchesBrand =
        brands.length === 0 || (!!product.brand && brands.includes(product.brand));
      const matchesFeature =
        features.length === 0 ||
        features.some((feature) => productMatchesFeature(product.name, feature));
      return matchesGroup && matchesBrand && matchesFeature;
    });
  }, [groups.join("|"), brands.join("|"), features.join("|")]);
}

export function useProductCount(group: string | null): number | undefined {
  return useLiveQuery(async () => {
    const products = await db.products.toArray();
    if (!group || group === ALL_GROUPS) {
      return products.length;
    }
    return products.filter((product) => productMatchesGroup(product.group, group)).length;
  }, [group]);
}

export function useProductSearch(query: string): ProductRecord[] | undefined {
  const normalized = query.trim();

  return useLiveQuery(async () => {
    if (!normalized) return [];
    const products = await db.products.toArray();
    return products.filter((product) => productMatchesQuery(product, normalized));
  }, [normalized]);
}
