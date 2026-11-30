/**
 * Mərkəzi API Endpoint-ləri
 * Bütün endpoint-lər yalnız bu obyektdən oxunur (hardcoded URL qadağandır).
 */
export const API_ROUTES = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    sendOtp: "/auth/otp/send",
    verifyOtp: "/auth/otp/verify",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
  },
  users: {
    me: "/users/me",
    profile: "/users/profile",
    changePassword: "/users/change-password",
    updateAvatar: "/users/avatar",
  },
  products: {
    list: "/products",
    detail: (id: string | number) => `/products/${id}`,
    updateImage: (id: string | number) => `/products/${id}/image`,
    search: "/products/search",
    groups: "/products/groups",
    brands: "/products/brands",
    features: "/products/features",
  },
  orders: {
    list: "/orders",
    detail: (id: string | number) => `/orders/${id}`,
    create: "/orders",
    cancel: (id: string | number) => `/orders/${id}/cancel`,
    invoice: (id: string | number) => `/orders/${id}/invoice`,
  },
  files: {
    uploadSingle: "/files/upload",
    uploadMultiple: "/files/upload-multiple",
    delete: (id: string) => `/files/${id}`,
  },
} as const;

export type ApiRoutes = typeof API_ROUTES;
