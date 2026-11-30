"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Checkbox, Empty, Spin } from "antd";
import { antdMessage as message } from "@/utils/antdFeedback";
import { FiArrowLeft, FiShoppingCart, FiTrash2 } from "react-icons/fi";
import PageHero from "@/components/Layout/PageHero";
import QuantityInput from "@/components/Basket/QuantityInput";
import LoginModal from "@/components/Auth/LoginModal";
import { useCartItems } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import {
  clearCart,
  removeCartItem,
  updateCartItemQuantity,
} from "@/repositories/cartRepository";
import { orderService } from "@/services/orderService";
import { ROUTES } from "@/data/routes";
import { formatUnitLabel } from "@/data/labels";
import { formatMoney } from "@/utils/formatMoney";

export default function BasketPage() {
  const router = useRouter();
  const items = useCartItems();
  const { isAuthenticated, user } = useAuth();
  const [deselectedIds, setDeselectedIds] = useState<Set<string>>(new Set());
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Derived state: useEffect-də setState çağırmadan seçilmiş məhsulları hesablayırıq
  const selectedIds = useMemo(() => {
    const next = new Set<string>();
    for (const item of items ?? []) {
      if (!deselectedIds.has(item.product.id)) {
        next.add(item.product.id);
      }
    }
    return next;
  }, [items, deselectedIds]);

  const selectedItems = useMemo(
    () => items?.filter((item) => selectedIds.has(item.product.id)) ?? [],
    [items, selectedIds],
  );

  const selectedTotal = useMemo(
    () =>
      selectedItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0,
      ),
    [selectedItems],
  );

  const allSelected =
    (items?.length ?? 0) > 0 && selectedIds.size === items!.length;
  const indeterminate = selectedIds.size > 0 && !allSelected;

  const toggleSelectAll = useCallback(
    (checked: boolean) => {
      if (!items) return;
      setDeselectedIds(
        checked ? new Set() : new Set(items.map((item) => item.product.id)),
      );
    },
    [items],
  );

  const toggleItem = useCallback((productId: string, checked: boolean) => {
    setDeselectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.delete(productId);
      else next.add(productId);
      return next;
    });
  }, []);

  const submitOrder = useCallback(async () => {
    if (selectedItems.length === 0) {
      message.warning("Sifariş üçün ən azı bir məhsul seçin");
      return;
    }

    setSubmitting(true);
    try {
      const order = await orderService.createOrderFromCart(selectedItems);
      await Promise.all(
        selectedItems.map((item) => removeCartItem(item.product.id)),
      );
      message.success(`Sifariş ${order.orderNumber} qeydə alındı`);
      router.push(ROUTES.orders);
    } catch {
      message.error("Sifariş tamamlanmadı");
    } finally {
      setSubmitting(false);
    }
  }, [selectedItems, router]);

  const handleCompleteOrder = useCallback(() => {
    if (selectedItems.length === 0) {
      message.warning("Sifariş üçün ən azı bir məhsul seçin");
      return;
    }

    if (!isAuthenticated || !user) {
      setLoginModalOpen(true);
      return;
    }

    submitOrder();
  }, [selectedItems, isAuthenticated, user, submitOrder]);

  return (
    <section className="min-h-screen py-8 md:py-12">
      <div className="container">
        <PageHero
          title="Sifarişinizi tamamlayın"
          subtitle="Seçdiyiniz məhsulları yoxlayın, miqdarları dəqiqləşdirin və sifarişi rəsmiləşdirin."
        />

        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-brand-gold text-xs font-bold uppercase tracking-[0.2em] mb-1">
              Səbət
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-brand-dark">
              Səbətim ({items?.length ?? 0})
            </h1>
          </div>
          {items && items.length > 0 && (
            <Button
              danger
              type="text"
              onClick={async () => {
                await clearCart();
                message.success("Səbət təmizləndi");
              }}
            >
              Səbəti təmizlə
            </Button>
          )}
        </div>

        {items === undefined ? (
          <div className="flex justify-center py-20">
            <Spin size="large" />
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-xl border border-brand-border p-12 text-center">
            <Empty description="Səbətiniz boşdur" />
            <Link
              href={ROUTES.home}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-gold text-brand-dark font-semibold hover:bg-brand-copper transition-colors"
            >
              <FiArrowLeft />
              Kataloqa qayıt
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-4">
              <div className="bg-white rounded-xl border border-brand-border px-5 py-3.5 flex items-center justify-between">
                <Checkbox
                  checked={allSelected}
                  indeterminate={indeterminate}
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                >
                  <span className="font-medium text-brand-dark text-sm">
                    Hamısını seç ({selectedIds.size}/{items.length})
                  </span>
                </Checkbox>
              </div>

              <div className="space-y-3">
                {items.map((item) => {
                  const isChecked = selectedIds.has(item.product.id);
                  return (
                    <div
                      key={item.product.id}
                      className="bg-white rounded-xl border border-brand-border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <Checkbox
                          checked={isChecked}
                          onChange={(e) =>
                            toggleItem(item.product.id, e.target.checked)
                          }
                          className="mt-1"
                        />
                        <div className="min-w-0">
                          <h3 className="font-semibold text-brand-dark text-sm sm:text-base line-clamp-2">
                            {item.product.name}
                          </h3>
                          <p className="text-xs text-gray-400 font-mono mt-1">
                            {item.product.code} ·{" "}
                            {formatUnitLabel(item.product.unit)}
                          </p>
                          <p className="text-brand-gold font-bold text-sm mt-1">
                            {formatMoney(
                              item.product.price,
                              item.product.currencyCode,
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <QuantityInput
                          value={item.quantity}
                          onChange={(qty) =>
                            updateCartItemQuantity(item.product.id, qty)
                          }
                        />
                        <div className="text-right min-w-[90px]">
                          <p className="font-bold text-brand-dark text-sm">
                            {formatMoney(
                              item.product.price * item.quantity,
                              item.product.currencyCode,
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCartItem(item.product.id)}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Səbətdən sil"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Link
                href={ROUTES.home}
                className="inline-flex items-center gap-2 text-sm font-medium text-brand-muted hover:text-brand-gold transition-colors pt-2"
              >
                <FiArrowLeft />
                Alış-verişə davam et
              </Link>
            </div>

            <aside className="w-full lg:w-88 shrink-0">
              <div className="bg-white rounded-xl border border-brand-border p-6 sticky top-24">
                <h2 className="font-bold text-brand-dark text-lg mb-4">
                  Sifariş xülasəsi
                </h2>
                <div className="space-y-3 text-sm border-b border-brand-border pb-4 mb-4">
                  <div className="flex justify-between text-gray-500">
                    <span>Seçilmiş məhsul</span>
                    <span className="font-semibold text-brand-dark">
                      {selectedIds.size} ədəd
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Ümumi məbləğ</span>
                    <span className="font-bold text-lg text-brand-gold">
                      {formatMoney(selectedTotal)}
                    </span>
                  </div>
                </div>
                <Button
                  type="primary"
                  size="large"
                  block
                  loading={submitting}
                  onClick={handleCompleteOrder}
                  icon={<FiShoppingCart />}
                  className="h-12 rounded-lg font-semibold bg-brand-gold hover:bg-brand-copper! border-none"
                >
                  Sifarişi tamamla
                </Button>
              </div>
            </aside>
          </div>
        )}
      </div>

      <LoginModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSuccess={() => submitOrder()}
      />
    </section>
  );
}
