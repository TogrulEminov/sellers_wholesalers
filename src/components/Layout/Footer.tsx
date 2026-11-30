"use client";

import Link from "next/link";
import { FiHeart, FiPackage, FiShoppingCart, FiUser } from "react-icons/fi";
import { ROUTES } from "@/data/routes";
import BrandLogo from "./BrandLogo";

const FOOTER_LINKS = [
  { href: ROUTES.home, label: "Kataloq", icon: null },
  { href: ROUTES.wishlist, label: "Seçilmişlər", icon: FiHeart },
  { href: ROUTES.basket, label: "Səbət", icon: FiShoppingCart },
  { href: ROUTES.orders, label: "Sifarişlər", icon: FiPackage },
  { href: ROUTES.profile, label: "Profilim", icon: FiUser },
] as const;

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-brand-dark text-white border-t-2 border-brand-gold/60">
      <div className="container py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <BrandLogo imageClassName="h-11" />
            </div>
            <p className="text-white/65 text-sm leading-relaxed max-w-sm">
              Parfumeriya, yağlar və aksesuarlar üzrə B2B topdan satış platforması.
              Sifariş, kataloq və hesab idarəetməsi bir yerdə.
            </p>
          </div>

          <div className="lg:col-span-3">
            <p className="text-[11px] font-bold text-brand-gold uppercase tracking-[0.18em] mb-4">
              Sürətli keçid
            </p>
            <nav className="flex flex-col gap-2.5">
              {FOOTER_LINKS.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-brand-gold-light transition-colors w-fit"
                >
                  {Icon && <Icon className="w-4 h-4 text-brand-gold/80" />}
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="lg:col-span-4">
            <p className="text-[11px] font-bold text-brand-gold uppercase tracking-[0.18em] mb-4">
              Əlaqə
            </p>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <span className="text-white font-medium">Telefon:</span>{" "}
                +994 12 000 00 00
              </li>
              <li>
                <span className="text-white font-medium">E-poçt:</span>{" "}
                info@hurrem.az
              </li>
              <li className="text-white/55 leading-relaxed pt-1">
                Bakı, Azərbaycan
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-brand-darker/60">
        <div className="container py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
          <p>© {year} Hürrem. Bütün hüquqlar qorunur.</p>
          <p className="text-brand-gold/80 font-medium">Hürrem B2B Topdan Satış</p>
        </div>
      </div>
    </footer>
  );
}
