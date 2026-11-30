"use client";

import { useQuery } from "@tanstack/react-query";
import { productService, type ProductFilterParams } from "@/services/productService";

export function useProducts(params: ProductFilterParams) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => productService.getProducts(params),
  });
}

export function useProductSearch(query: string, page = 1, pageSize = 12) {
  return useQuery({
    queryKey: ["products", "search", query, page, pageSize],
    queryFn: () => productService.searchProducts(query, page, pageSize),
    enabled: Boolean(query.trim()),
  });
}

export function useProductGroups(brands?: string[]) {
  return useQuery({
    queryKey: ["products", "groups", brands ?? []],
    queryFn: () => productService.getGroups(brands),
  });
}

export function useProductBrands() {
  return useQuery({
    queryKey: ["products", "brands"],
    queryFn: () => productService.getBrands(),
  });
}

export function useProductFeatures(groups?: string[]) {
  return useQuery({
    queryKey: ["products", "features", groups ?? []],
    queryFn: () => productService.getFeatures(groups),
    enabled: Boolean(groups && groups.length > 0),
  });
}
