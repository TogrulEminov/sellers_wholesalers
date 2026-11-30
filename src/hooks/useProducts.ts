"use client";

import { useAsyncQuery } from "@/hooks/useApi";
import { productService, type ProductFilterParams } from "@/services/productService";

export function useProducts(params: ProductFilterParams) {
  const depsKey = JSON.stringify(params);
  return useAsyncQuery(() => productService.getProducts(params), depsKey);
}

export function useProductSearch(query: string, page = 1, pageSize = 12) {
  const depsKey = `${query}|${page}|${pageSize}`;
  return useAsyncQuery(
    () => productService.searchProducts(query, page, pageSize),
    depsKey,
    { enabled: Boolean(query.trim()) },
  );
}

export function useProductGroups(brands?: string[]) {
  const depsKey = (brands ?? []).join("|");
  return useAsyncQuery(() => productService.getGroups(brands), depsKey);
}

export function useProductBrands() {
  return useAsyncQuery(() => productService.getBrands(), "brands");
}

export function useProductFeatures(groups?: string[]) {
  const depsKey = (groups ?? []).join("|");
  return useAsyncQuery(() => productService.getFeatures(groups), depsKey, {
    enabled: Boolean(groups && groups.length > 0),
  });
}
