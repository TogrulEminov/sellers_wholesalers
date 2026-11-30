import type {
  BrandOption,
  GroupOption,
  PaginatedResponse,
  ProductItem,
} from "@/shared/api/types";
import productsJson from "@/json/Product.json";
import groupsJson from "@/json/Group.json";

/**
 * Müvəqqəti JSON fallback kataloqu.
 * API cavab vermədikdə məhsul, brend, qrup və xüsusiyyət datalarını təmin edir.
 * Backend tam inteqrasiya olunduqda bu faylı və `src/json/` qovluğunu silə bilərsiniz.
 */

interface RawProduct {
  Id?: number | string;
  Code?: string;
  Name?: string;
  Unit?: string;
  Group?: string | null;
  Brand?: string | null;
  CurrencyCode?: string;
  PriceClass?: number;
  Price?: number;
}

interface RawGroup {
  Id?: number;
  Name?: string;
  Module?: string;
  IsWebVisible?: number | null;
}

const FEATURE_PATTERN = /(\d+(?:[.,]\d+)?)\s?(ml|qr|gr|kq|lt|l)\b/i;

function extractFeature(name: string): string | null {
  const match = name.match(FEATURE_PATTERN);
  if (!match) return null;
  const [, amount, unit] = match;
  return `${amount.replace(",", ".")}${unit.toUpperCase()}`;
}

const rawProducts: RawProduct[] = Array.isArray(
  (productsJson as { Product?: RawProduct[] }).Product,
)
  ? (productsJson as { Product: RawProduct[] }).Product
  : [];

const rawGroups: RawGroup[] = Array.isArray(
  (groupsJson as { Group?: RawGroup[] }).Group,
)
  ? (groupsJson as { Group: RawGroup[] }).Group
  : [];

export const FALLBACK_PRODUCTS: ProductItem[] = rawProducts.map((p, index) => ({
  id: String(p.Id ?? index + 1),
  code: String(p.Code ?? p.Id ?? index + 1),
  name: p.Name ?? "",
  unit: p.Unit ?? "ədəd",
  group: p.Group ?? null,
  brand: p.Brand ?? null,
  currencyCode: p.CurrencyCode ?? "AZN",
  priceClass: p.PriceClass ?? 1,
  price: Number(p.Price ?? 0),
}));

export function getFallbackProducts(params?: {
  groups?: string[];
  brands?: string[];
  features?: string[];
  query?: string;
  page?: number;
  pageSize?: number;
}): PaginatedResponse<ProductItem> {
  const groups = params?.groups ?? [];
  const brands = params?.brands ?? [];
  const features = params?.features ?? [];
  const query = (params?.query ?? "").trim().toLowerCase();
  const page = Math.max(1, params?.page ?? 1);
  const pageSize = params?.pageSize ?? 12;

  const filtered = FALLBACK_PRODUCTS.filter((product) => {
    if (groups.length > 0) {
      const pGroup = (product.group ?? "").trim().toLowerCase();
      if (!groups.some((g) => g.trim().toLowerCase() === pGroup)) return false;
    }

    if (brands.length > 0) {
      if (!product.brand || !brands.includes(product.brand)) return false;
    }

    if (features.length > 0) {
      const feat = extractFeature(product.name);
      if (!feat || !features.includes(feat)) return false;
    }

    if (query) {
      const haystack = [
        product.name,
        product.code,
        product.brand,
        product.group,
        product.unit,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  const total = filtered.length;
  const start = (page - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export function getFallbackBrands(): BrandOption[] {
  const counts = new Map<string, number>();
  for (const p of FALLBACK_PRODUCTS) {
    if (!p.brand) continue;
    counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, count]) => ({ name, label: name, count }));
}

export function getFallbackGroups(brands?: string[]): GroupOption[] {
  const activeBrands = brands && brands.length > 0 ? new Set(brands) : null;

  const counts = new Map<string, number>();
  for (const p of FALLBACK_PRODUCTS) {
    if (!p.group) continue;
    if (activeBrands && (!p.brand || !activeBrands.has(p.brand))) continue;
    counts.set(p.group, (counts.get(p.group) ?? 0) + 1);
  }

  const catalogGroups = rawGroups
    .filter((g) => g.Name && (g.IsWebVisible === undefined || g.IsWebVisible === null || g.IsWebVisible === 1))
    .map((g) => g.Name as string);

  const uniqueNames =
    catalogGroups.length > 0
      ? Array.from(new Set(catalogGroups)).filter((name) =>
          activeBrands ? (counts.get(name) ?? 0) > 0 : true,
        )
      : Array.from(counts.keys());

  return uniqueNames
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({
      name,
      label: name,
      count: counts.get(name) ?? 0,
    }));
}

export function getFallbackFeatures(
  groups?: string[],
): { name: string; label: string }[] {
  const activeGroups =
    groups && groups.length > 0
      ? new Set(groups.map((g) => g.trim().toLowerCase()))
      : null;

  const set = new Set<string>();
  for (const p of FALLBACK_PRODUCTS) {
    if (activeGroups) {
      const pGroup = (p.group ?? "").trim().toLowerCase();
      if (!activeGroups.has(pGroup)) continue;
    }
    const feat = extractFeature(p.name);
    if (feat) set.add(feat);
  }

  return Array.from(set)
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ name, label: name }));
}
