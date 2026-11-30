export const ROUTES = {
  home: "/",
  search: "/search",
  searchWithQuery: (query: string) => `/search?query=${encodeURIComponent(query)}`,
  wishlist: "/wishlist",
  basket: "/basket",
  orders: "/orders",
  profile: "/profile",
  admin: "/admin",
  login: "/login",
  forbidden: "/403",
} as const;

export const SEARCH_PARAMS = {
  group: "group",
  brand: "brand",
  feature: "feature",
  query: "query",
  page: "page",
} as const;
