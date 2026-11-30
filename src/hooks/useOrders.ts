"use client";

import { useQuery } from "@tanstack/react-query";
import { orderService } from "@/services/orderService";

export function useOrders(enabled = true) {
  return useQuery({
    queryKey: ["orders"],
    queryFn: () => orderService.getOrders(),
    enabled,
  });
}
