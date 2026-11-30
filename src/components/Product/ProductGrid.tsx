"use client";

import { Empty, Pagination, Spin } from "antd";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SEARCH_PARAMS } from "@/data/routes";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "./ProductCard";

const PAGE_SIZE = 12;

export function ProductGrid() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const groups = searchParams.getAll(SEARCH_PARAMS.group);
  const brands = searchParams.getAll(SEARCH_PARAMS.brand);
  const features = searchParams.getAll(SEARCH_PARAMS.feature);
  const page = Math.max(1, Number(searchParams.get(SEARCH_PARAMS.page) ?? "1"));

  const { data, isLoading, isError } = useProducts({
    groups: groups.length > 0 ? groups : undefined,
    brands: brands.length > 0 ? brands : undefined,
    features: features.length > 0 ? features : undefined,
    page,
    pageSize: PAGE_SIZE,
  });

  const setPage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams.toString());
    if (nextPage <= 1) {
      next.delete(SEARCH_PARAMS.page);
    } else {
      next.set(SEARCH_PARAMS.page, String(nextPage));
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" />
      </div>
    );
  }

  const products = data?.items ?? [];
  const total = data?.total ?? 0;

  if (isError || total === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-white rounded-xl border border-brand-border">
        <Empty
          description={
            isError
              ? "Məhsulları yükləmək mümkün olmadı (API bağlantısını yoxlayın)"
              : groups.length === 0 && brands.length === 0 && features.length === 0
                ? "Məhsul tapılmadı"
                : "Seçilmiş filtrlərə uyğun məhsul yoxdur"
          }
          className="[&_.ant-empty-description]:text-gray-400"
        />
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {total > PAGE_SIZE && (
        <div className="mt-10 w-full">
          <Pagination
            current={page}
            pageSize={PAGE_SIZE}
            total={total}
            onChange={setPage}
            align="center"
            showSizeChanger={false}
          />
        </div>
      )}
    </>
  );
}

export default ProductGrid;
