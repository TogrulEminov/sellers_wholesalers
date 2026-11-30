"use client";

import { useAsyncQuery } from "@/hooks/useApi";
import { orderService } from "@/services/orderService";

export function useOrders(enabled = true) {
  return useAsyncQuery(() => orderService.getOrders(), "orders", { enabled });
}
