"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button, Empty, Select, Spin } from "antd";
import { antdMessage as message, antdModal as Modal } from "@/utils/antdFeedback";
import { FiArrowLeft, FiTrash2 } from "react-icons/fi";
import PageHero from "@/components/Layout/PageHero";
import ProductCard from "@/components/Product/ProductCard";
import {
  useWishlistItems,
  type WishlistSort,
} from "@/hooks/useWishlist";
import { clearWishlistDb } from "@/repositories/wishlistRepository";
import { ROUTES } from "@/data/routes";

export default function WishlistPage() {
  const items = useWishlistItems();
  const [sortBy, setSortBy] = useState<WishlistSort>("newest");

  const sortedItems = useMemo(() => {
    if (!items) return [];
    const copy = [...items];
    if (sortBy === "price-asc") {
      copy.sort((a, b) => a.product.price - b.product.price);
    } else if (sortBy === "price-desc") {
      copy.sort((a, b) => b.product.price - a.product.price);
    } else if (sortBy === "name-asc") {
      copy.sort((a, b) => a.product.name.localeCompare(b.product.name));
    } else {
      copy.sort((a, b) => b.addedAt - a.addedAt);
    }
    return copy;
  }, [items, sortBy]);

  const handleClear = () => {
    Modal.confirm({
      title: "İstək siyahısını təmizləmək istəyirsiniz?",
      content: "Bütün seçilmiş məhsullar siyahıdan silinəcək.",
      okText: "Təmizlə",
      cancelText: "Ləğv et",
      okButtonProps: { danger: true },
      onOk: async () => {
        await clearWishlistDb();
        message.success("İstək siyahısı təmizləndi");
      },
    });
  };

  return (
    <section className="min-h-screen py-8 md:py-12">
      <div className="container">
        <PageHero
          title="Seçilmiş məhsullarınız"
          subtitle="Bəyəndiyiniz məhsulları burada saxlayın və hazır olduğunuzda səbətə əlavə edin."
        />

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-brand-gold text-xs font-bold uppercase tracking-[0.2em] mb-1">
              Seçilmişlər
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-brand-dark">
              İstək siyahım ({items?.length ?? 0})
            </h1>
          </div>

          {items && items.length > 0 && (
            <div className="flex items-center gap-3">
              <Select<WishlistSort>
                value={sortBy}
                onChange={setSortBy}
                className="w-44"
                options={[
                  { value: "newest", label: "Ən yenilər" },
                  { value: "price-asc", label: "Qiymət: aşağıdan yuxarı" },
                  { value: "price-desc", label: "Qiymət: yuxarıdan aşağı" },
                  { value: "name-asc", label: "Ada görə (A-Z)" },
                ]}
              />
              <Button danger icon={<FiTrash2 />} onClick={handleClear}>
                Təmizlə
              </Button>
            </div>
          )}
        </div>

        {items === undefined ? (
          <div className="flex justify-center py-20">
            <Spin size="large" />
          </div>
        ) : sortedItems.length === 0 ? (
          <div className="bg-white rounded-xl border border-brand-border p-12 text-center">
            <Empty description="İstək siyahınız boşdur" />
            <Link
              href={ROUTES.home}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-gold text-brand-dark font-semibold hover:bg-brand-copper transition-colors"
            >
              <FiArrowLeft />
              Kataloqa qayıt
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
            {sortedItems.map((item) => (
              <ProductCard key={item.productId} product={item.product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
