"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import { antdMessage as message } from "@/utils/antdFeedback";
import type { ProductItem } from "@/shared/api/types";
import { formatMoney } from "@/utils/formatMoney";
import { getR2ImageUrl } from "@/utils/getFileUrl";
import { formatUnitLabel } from "@/data/labels";
import { useIsInCart } from "@/hooks/useCart";
import { useIsInWishlist } from "@/hooks/useWishlist";
import { addCartItem } from "@/repositories/cartRepository";
import { toggleWishlistDb } from "@/repositories/wishlistRepository";
import { FaCheck, FaHeart, FaShoppingCart } from "react-icons/fa";
import { GiPerfumeBottle } from "react-icons/gi";
import QuantityInput from "../Basket/QuantityInput";

interface Props {
  product: ProductItem;
}

export default function ProductCard({ product }: Props) {
  const groupLabel = product.group ?? null;
  const imageSrc = getR2ImageUrl(product.imageUrl);
  const { inCart } = useIsInCart(product.id);
  const inWishlist = useIsInWishlist(product.id);
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = async (e: MouseEvent) => {
    e.stopPropagation();
    if (inCart) return;

    try {
      const added = await addCartItem(product, quantity);
      if (added) {
        message.success(`${product.name} səbətə əlavə edildi`);
        setQuantity(1);
      }
    } catch {
      message.error("Səbətə əlavə edilə bilmədi");
    }
  };

  const handleWishlist = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      const added = await toggleWishlistDb(product);
      if (added) {
        message.success(`${product.name} istək siyahısına əlavə edildi`);
      } else {
        message.info(`${product.name} istək siyahısından silindi`);
      }
    } catch {
      message.error("Əməliyyat alınmadı");
    }
  };

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(22,20,18,0.08)]
        ${inCart ? "border-brand-gold/70 shadow-[0_6px_20px_rgba(212,150,42,0.12)]" : "border-brand-border/90 hover:border-brand-gold/45"}`}
    >
      <div className="relative aspect-4/3 overflow-hidden bg-linear-to-br from-brand-sand via-brand-cream to-brand-gold/10 flex items-center justify-center">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <>
            <div
              className="absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgba(22,20,18,0.08) 1px, transparent 1px)",
                backgroundSize: "16px 16px",
              }}
            />
            <GiPerfumeBottle className="relative text-brand-dark/12 group-hover:text-brand-gold/30 transition-colors duration-300 text-[84px]" />
          </>
        )}

        {!inCart && quantity > 1 && (
          <div className="absolute bottom-3 left-3">
            <span className="inline-flex items-baseline gap-1 bg-brand-dark text-brand-gold-light text-[12px] font-bold px-2.5 py-1 rounded-full tabular-nums shadow-sm">
              {formatMoney(product.price * quantity, product.currencyCode)}
              <span className="text-white/65 text-[10px] font-semibold">
                × {quantity}
              </span>
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          <span className="bg-brand-dark/90 text-brand-gold-light text-[9.5px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full backdrop-blur-xs">
            {formatUnitLabel(product.unit)}
          </span>
        </div>

        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleWishlist}
            className="w-9 h-9 bg-white/95 backdrop-blur-xs border border-brand-border/80 rounded-full flex items-center justify-center hover:border-red-300 hover:scale-105 transition-all cursor-pointer shadow-xs"
            title={
              inWishlist ? "İstək siyahısından sil" : "İstək siyahısına əlavə et"
            }
          >
            <FaHeart
              className={`text-[14px] transition-colors ${inWishlist ? "text-red-500" : "text-brand-muted/60 hover:text-red-400"}`}
            />
          </button>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={inCart}
            className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-200 shadow-xs
              ${
                inCart
                  ? "bg-brand-success border-brand-success text-white cursor-default"
                  : "bg-white/95 border-brand-border/80 hover:border-brand-gold hover:bg-brand-gold hover:text-brand-dark cursor-pointer"
              }`}
            title={inCart ? "Səbətdədir" : "Səbətə əlavə et"}
          >
            {inCart ? (
              <FaCheck className="text-white text-[14px]" />
            ) : (
              <FaShoppingCart className="text-[14px] text-brand-dark/70" />
            )}
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-brand-dark font-semibold text-[15px] leading-snug mb-2 line-clamp-2 min-h-[2.6rem] group-hover:text-brand-copper transition-colors duration-200">
          {product.name}
        </h3>

        <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
          <span className="inline-flex items-center bg-brand-sand text-brand-dark/80 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full font-mono">
            {product.code}
          </span>
          {product.brand && (
            <span className="inline-flex items-center border border-brand-border text-brand-muted text-[10px] font-semibold px-2 py-0.5 rounded-full">
              {product.brand}
            </span>
          )}
          {inCart && (
            <span className="inline-flex items-center gap-1 bg-brand-success/12 text-brand-success text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
              <FaCheck className="text-[9px]" />
              Səbətdədir
            </span>
          )}
        </div>

        {groupLabel && (
          <p className="text-brand-muted text-[11.5px] mb-3 line-clamp-1">
            {groupLabel}
          </p>
        )}

        <div className="mt-auto">
          <div className="h-px bg-brand-border/80 mb-3" />

          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-baseline gap-1">
              <span className="text-brand-dark font-bold text-[20px] tracking-tight tabular-nums">
                {formatMoney(product.price, product.currencyCode)}
              </span>
              <span className="text-brand-muted text-[11px]">
                / {formatUnitLabel(product.unit)}
              </span>
            </div>

            {!inCart && (
              <div onClick={(e) => e.stopPropagation()}>
                <QuantityInput value={quantity} onChange={setQuantity} />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={inCart}
            className={`w-full rounded-xl h-10 text-[13px] font-semibold transition-all duration-200 flex items-center justify-center gap-2
              ${
                inCart
                  ? "bg-brand-success/12 text-brand-success cursor-default"
                  : "bg-brand-dark hover:bg-brand-gold text-brand-gold-light hover:text-brand-dark cursor-pointer"
              }`}
          >
            {inCart ? (
              <>
                <FaCheck className="text-[14px]" />
                <span>Səbətdədir</span>
              </>
            ) : (
              <>
                <FaShoppingCart className="text-[14px]" />
                <span>Səbətə əlavə et</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
