import type { OrderStatus } from "@/shared/api/types";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Gözləmədə",
  confirmed: "Təsdiqləndi",
  shipped: "Göndərildi",
  delivered: "Çatdırıldı",
  cancelled: "Ləğv edildi",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export function formatUnitLabel(unit?: string | null): string {
  if (!unit) return "ədəd";
  const normalized = unit.trim().toLowerCase();
  const map: Record<string, string> = {
    ed: "ədəd",
    eded: "ədəd",
    pcs: "ədəd",
    piece: "ədəd",
    qr: "qr",
    gr: "qr",
    kq: "kq",
    kg: "kq",
    ml: "ml",
    lt: "lt",
    l: "lt",
  };
  return map[normalized] ?? unit;
}

export function formatOrderDate(value: number | string): string {
  try {
    const date = new Date(value);
    return new Intl.DateTimeFormat("az-AZ", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return String(value);
  }
}
