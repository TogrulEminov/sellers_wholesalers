import type { UserRole } from "./enums";

export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  statusCode?: number;
  success?: boolean;
}

export interface PaginatedResponse<T = unknown> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiErrorResponse {
  message?: string | string[];
  error?: string;
  statusCode?: number;
  errors?:
    | Record<string, string[] | string>
    | Array<{ field: string; message: string }>;
  validationErrors?: Record<string, string>;
}

export interface ParsedApiError {
  message: string;
  statusCode?: number;
  fieldErrors: Record<string, string>;
  raw?: unknown;
}

export interface UploadedFile {
  id: string;
  url: string;
  originalName?: string;
  name?: string;
  size?: number;
  mimeType?: string;
}

export interface UserProfile {
  id: string;
  code?: string;
  name: string;
  lastName?: string;
  email?: string;
  phone?: string;
  mobilePhone?: string;
  role?: UserRole;
  roles?: UserRole[];
  group?: string;
  department?: string;
  currencyCode?: string;
  priceClass?: number;
  isActive?: number | boolean;
  avatar?: string;
  birthDate?: string | null;
}

export interface ProductItem {
  id: string;
  code: string;
  name: string;
  unit: string;
  group?: string | null;
  brand?: string | null;
  currencyCode?: string;
  priceClass?: number;
  price: number;
  imageUrl?: string | null;
  stock?: number;
  description?: string;
}

export interface GroupOption {
  id?: number | string;
  name: string;
  label?: string;
  count?: number;
}

export interface BrandOption {
  id?: number | string;
  name: string;
  label?: string;
  count?: number;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItemRecord {
  productId?: string;
  productCode: string;
  productName: string;
  quantity: number;
  unit: string;
  price: number;
}

export interface OrderInvoiceRecord {
  fileName: string;
  issuedAt: number | string;
  url?: string;
}

export interface OrderRecord {
  id: string;
  customerId?: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  currencyCode: string;
  itemCount: number;
  items: OrderItemRecord[];
  createdAt: number | string;
  invoice?: OrderInvoiceRecord;
}
