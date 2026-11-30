"use client";

import { Empty, Spin } from "antd";
import PageHero from "@/components/Layout/PageHero";
import { AuthGuard } from "@/shared/router/AuthGuard";
import { useAuthStore } from "@/stores/useAuthStore";
import { useOrders } from "@/hooks/useOrders";
import {
  formatOrderDate,
  formatUnitLabel,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from "@/data/labels";
import { formatMoney } from "@/utils/formatMoney";
import { UserRole } from "@/shared/api/enums";

function OrdersContent() {
  const user = useAuthStore((state) => state.user);
  const { data: orders, isLoading } = useOrders(Boolean(user));

  return (
    <section className="min-h-screen py-8 md:py-12">
      <div className="container">
        <PageHero
          title="Sifariş tarixçəniz"
          subtitle="Bütün sifarişlərinizi və qaimə fakturalarınızı burada izləyin."
        />

        <div className="mb-8 pb-4 border-b border-gray-200">
          <p className="text-brand-gold text-xs font-bold uppercase tracking-[0.2em] mb-2">
            Hesab
          </p>
          <h1 className="text-2xl md:text-3xl font-bold text-brand-dark mb-1">
            Sifarişlərim
          </h1>
          {user && (
            <p className="text-gray-500 text-sm">
              {user.name}
              {user.code ? ` · ${user.code}` : ""}
              {user.group ? ` · ${user.group}` : ""}
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spin size="large" />
          </div>
        ) : !orders || orders.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12">
            <Empty description="Hələ sifarişiniz yoxdur" />
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order.id}
                className="bg-white rounded-lg border border-gray-200 overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 border-b border-gray-100">
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="font-bold text-brand-dark">
                        {order.orderNumber}
                      </h2>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${ORDER_STATUS_COLORS[order.status]}`}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm mt-1">
                      {formatOrderDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xl font-bold text-brand-gold">
                      {formatMoney(order.totalAmount, order.currencyCode)}
                    </p>
                    <p className="text-gray-400 text-xs mt-0.5">
                      {order.itemCount} məhsul
                    </p>
                  </div>
                </div>

                <div className="px-5 py-4 space-y-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-${idx}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2 border-b border-gray-100 last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-brand-dark text-sm line-clamp-1">
                          {item.productName}
                        </p>
                        <p className="text-gray-400 text-xs font-mono mt-0.5">
                          {item.productCode}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-sm shrink-0">
                        <span className="text-gray-500">
                          {item.quantity} {formatUnitLabel(item.unit)}
                        </span>
                        <span className="font-semibold text-brand-dark">
                          {formatMoney(
                            item.price * item.quantity,
                            order.currencyCode,
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function OrdersPage() {
  return (
    <AuthGuard>
      <OrdersContent />
    </AuthGuard>
  );
}
