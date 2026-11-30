import { apiClient } from "@/shared/api/axios";
import { API_ROUTES } from "@/shared/api/apiRoutes";
import type { CartItemWithProduct } from "@/db/types";
import type { ApiResponse, OrderRecord } from "@/shared/api/types";

export const orderService = {
  getOrders: async (): Promise<OrderRecord[]> => {
    const response = await apiClient.get<ApiResponse<OrderRecord[]> | OrderRecord[]>(
      API_ROUTES.orders.list,
    );
    const data =
      response.data && typeof response.data === "object" && "data" in response.data
        ? (response.data as ApiResponse<OrderRecord[]>).data
        : (response.data as OrderRecord[]);
    return Array.isArray(data) ? data : [];
  },

  createOrderFromCart: async (items: CartItemWithProduct[]): Promise<OrderRecord> => {
    const payload = {
      items: items.map((item) => ({
        productId: item.product.id,
        productCode: item.product.code,
        productName: item.product.name,
        quantity: item.quantity,
        unit: item.product.unit,
        price: item.product.price,
      })),
    };

    const response = await apiClient.post<ApiResponse<OrderRecord> | OrderRecord>(
      API_ROUTES.orders.create,
      payload,
    );

    return response.data && typeof response.data === "object" && "data" in response.data
      ? (response.data as ApiResponse<OrderRecord>).data
      : (response.data as OrderRecord);
  },
};
