import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import { productMatchesGroup } from "../data/groupLabels";
import { extractProductFeature } from "../data/productFeatures";

export interface ProductFeatureOption {
  name: string;
  label: string;
}

export function useProductFeatures(groups: string[]): ProductFeatureOption[] | undefined {
  return useLiveQuery(async () => {
    if (groups.length === 0) return [];

    const products = await db.products.toArray();
    const names = new Set<string>();
    for (const product of products) {
      if (!groups.some((group) => productMatchesGroup(product.group, group))) continue;
      const feature = extractProductFeature(product.name);
      if (feature) names.add(feature);
    }

    return Array.from(names)
      .sort((a, b) => parseFloat(a) - parseFloat(b))
      .map((name) => ({ name, label: name }));
  }, [groups.join("|")]);
}
