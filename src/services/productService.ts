import { ENV } from "@/utils/env";
import { apiClient, type CustomAxiosRequestConfig } from "@/shared/api/axios";
import { API_ROUTES } from "@/shared/api/apiRoutes";
import type {
  ApiResponse,
  BrandOption,
  GroupOption,
  PaginatedResponse,
  ProductItem,
} from "@/shared/api/types";
import {
  getFallbackBrands,
  getFallbackFeatures,
  getFallbackGroups,
  getFallbackProducts,
} from "@/data/fallbackCatalog";

export interface ProductFilterParams {
  groups?: string[];
  brands?: string[];
  features?: string[];
  query?: string;
  page?: number;
  pageSize?: number;
}

function unwrapData<T>(payload: ApiResponse<T> | T): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as ApiResponse<T>).data;
  }
  return payload as T;
}

const silentConfig = { skipGlobalError: true } as CustomAxiosRequestConfig;

export const productService = {
  getProducts: async (
    params?: ProductFilterParams,
  ): Promise<PaginatedResponse<ProductItem>> => {
    if (!ENV.HAS_API) {
      return getFallbackProducts(params);
    }

    try {
      const response = await apiClient.get<
        | ApiResponse<PaginatedResponse<ProductItem> | ProductItem[]>
        | PaginatedResponse<ProductItem>
        | ProductItem[]
      >(API_ROUTES.products.list, { ...silentConfig, params });

      const data = unwrapData(response.data);

      if (Array.isArray(data)) {
        const page = params?.page ?? 1;
        const pageSize = params?.pageSize ?? 12;
        return {
          items: data,
          total: data.length,
          page,
          pageSize,
          totalPages: Math.max(1, Math.ceil(data.length / pageSize)),
        };
      }

      if (data && Array.isArray(data.items)) {
        return data;
      }

      return getFallbackProducts(params);
    } catch {
      return getFallbackProducts(params);
    }
  },

  searchProducts: async (
    query: string,
    page = 1,
    pageSize = 12,
  ): Promise<PaginatedResponse<ProductItem>> => {
    if (!ENV.HAS_API) {
      return getFallbackProducts({ query, page, pageSize });
    }

    try {
      const response = await apiClient.get<
        | ApiResponse<PaginatedResponse<ProductItem> | ProductItem[]>
        | PaginatedResponse<ProductItem>
        | ProductItem[]
      >(API_ROUTES.products.search, {
        ...silentConfig,
        params: { query, page, pageSize },
      });

      const data = unwrapData(response.data);
      if (Array.isArray(data)) {
        return {
          items: data,
          total: data.length,
          page,
          pageSize,
          totalPages: Math.max(1, Math.ceil(data.length / pageSize)),
        };
      }

      if (data && Array.isArray(data.items)) {
        return data;
      }

      return getFallbackProducts({ query, page, pageSize });
    } catch {
      return getFallbackProducts({ query, page, pageSize });
    }
  },

  getGroups: async (brands?: string[]): Promise<GroupOption[]> => {
    if (!ENV.HAS_API) {
      return getFallbackGroups(brands);
    }

    try {
      const response = await apiClient.get<
        ApiResponse<GroupOption[]> | GroupOption[]
      >(API_ROUTES.products.groups, {
        ...silentConfig,
        params: brands && brands.length > 0 ? { brands } : undefined,
      });
      const data = unwrapData(response.data);
      return Array.isArray(data) ? data : getFallbackGroups(brands);
    } catch {
      return getFallbackGroups(brands);
    }
  },

  getBrands: async (): Promise<BrandOption[]> => {
    if (!ENV.HAS_API) {
      return getFallbackBrands();
    }

    try {
      const response = await apiClient.get<
        ApiResponse<BrandOption[]> | BrandOption[]
      >(API_ROUTES.products.brands, silentConfig);
      const data = unwrapData(response.data);
      return Array.isArray(data) ? data : getFallbackBrands();
    } catch {
      return getFallbackBrands();
    }
  },

  getFeatures: async (
    groups?: string[],
  ): Promise<{ name: string; label: string }[]> => {
    if (!ENV.HAS_API) {
      return getFallbackFeatures(groups);
    }

    try {
      const response = await apiClient.get<
        | ApiResponse<{ name: string; label: string }[]>
        | { name: string; label: string }[]
      >(API_ROUTES.products.features, {
        ...silentConfig,
        params: groups && groups.length > 0 ? { groups } : undefined,
      });
      const data = unwrapData(response.data);
      return Array.isArray(data) ? data : getFallbackFeatures(groups);
    } catch {
      return getFallbackFeatures(groups);
    }
  },

  /**
   * Two-step upload: fayl əvvəlcə fileService.uploadSingle ilə storage-a yüklənir,
   * qayıdan imageId (UUID) bu endpoint ilə məhsula bağlanır.
   */
  updateProductImage: async (
    productId: string,
    imageId: string | null,
  ): Promise<ProductItem> => {
    const response = await apiClient.patch<ApiResponse<ProductItem> | ProductItem>(
      API_ROUTES.products.updateImage(productId),
      { imageId },
    );
    return unwrapData(response.data);
  },
};
