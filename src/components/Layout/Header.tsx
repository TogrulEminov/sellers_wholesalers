"use client";

import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiLogOut,
  FiPackage,
  FiChevronDown,
  FiPhone,
  FiImage,
} from "react-icons/fi";
import { Dropdown } from "antd";
import { antdMessage as message } from "@/utils/antdFeedback";
import BrandLogo from "./BrandLogo";
import SearchComponent from "./Search";
import { ROUTES } from "@/data/routes";
import { useCartItemCount } from "@/hooks/useCart";
import { useWishlistCount } from "@/hooks/useWishlist";
import { useAuth } from "@/hooks/useAuth";
import { logout } from "@/services/authService";
import { hasRequiredRole } from "@/shared/router/AuthGuard";
import { UserRole } from "@/shared/api/enums";
import type { UserProfile } from "@/shared/api/types";

function NavIconLink({
  href,
  icon,
  label,
  badge,
  active,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  badge?: number;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      title={label}
      className={`relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150
        ${active
          ? "bg-brand-sand text-brand-gold shadow-2xs"
          : "text-brand-dark/75 hover:text-brand-gold hover:bg-brand-sand/70"
        }`}
    >
      <span className="text-[19px]">{icon}</span>
      <span className="hidden xl:inline">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-brand-gold text-brand-dark text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
          {badge}
        </span>
      )}
    </Link>
  );
}

function UserDropdownPanel({
  user,
  onProfile,
  onOrders,
  onBasket,
  onAdmin,
  onLogout,
}: {
  user: UserProfile;
  onProfile: () => void;
  onOrders: () => void;
  onBasket: () => void;
  onAdmin: () => void;
  onLogout: () => void;
}) {
  const userName = user?.name || "İstifadəçi";
  const isSuperAdmin = hasRequiredRole(user, [UserRole.SUPER_ADMIN]);
  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const menuItems = [
    ...(isSuperAdmin
      ? [
        {
          icon: <FiImage className="text-base" />,
          label: "Admin Panel (Şəkillər)",
          onClick: onAdmin,
        },
      ]
      : []),
    { icon: <FiUser className="text-base" />, label: "Profilim", onClick: onProfile },
    { icon: <FiPackage className="text-base" />, label: "Sifarişlərim", onClick: onOrders },
    { icon: <FiShoppingCart className="text-base" />, label: "Səbətim", onClick: onBasket },
    { icon: <FiLogOut className="text-base" />, label: "Çıxış", onClick: onLogout, danger: true },
  ];

  return (
    <div className="bg-white rounded-xl shadow-xl border border-brand-border overflow-hidden min-w-[272px]">
      <div className="px-4 py-4 bg-brand-dark text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-brand-gold flex items-center justify-center text-brand-dark font-bold text-sm shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white text-sm truncate">{userName}</p>
            <p className="text-brand-gold-light text-xs mt-0.5">{user?.code || ""}</p>
          </div>
        </div>
        <div className="mt-3 space-y-1 text-xs text-white/70">
          {user?.group && (
            <p>
              <span className="font-medium text-white">Qrup:</span> {user.group}
            </p>
          )}
          {user?.department && (
            <p>
              <span className="font-medium text-white">Filial:</span> {user.department}
            </p>
          )}
          {user?.phone && (
            <p className="flex items-center gap-2">
              <FiPhone className="shrink-0 text-brand-gold" />
              {user.phone}
            </p>
          )}
        </div>
      </div>

      <div className="p-1.5">
        {menuItems.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer
              ${item.danger ? "text-red-500 hover:bg-red-50" : "text-brand-dark hover:bg-brand-sand/60"}`}
          >
            <span className={item.danger ? "text-red-400" : "text-brand-gold"}>
              {item.icon}
            </span>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const cartCount = useCartItemCount();
  const wishlistCount = useWishlistCount();
  const { isAuthenticated, user, loading } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      message.success("Hesabdan çıxış edildi");
      router.push(ROUTES.home);
    } catch {
      message.error("Çıxış zamanı xəta baş verdi");
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-t-2 border-t-brand-gold border-b border-b-brand-border shadow-[0_2px_14px_rgba(22,20,18,0.04)]">
      <div className="container px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 sm:gap-6 py-3 min-h-[4.5rem]">
          <BrandLogo imageClassName="h-9 sm:h-11" />

          <div className="flex-1 max-w-lg hidden md:block px-2">
            <Suspense fallback={<div className="h-10 rounded-lg bg-brand-sand/50" />}>
              <SearchComponent />
            </Suspense>
          </div>

          <nav className="flex items-center gap-1.5">
            <NavIconLink
              href={ROUTES.wishlist}
              icon={<FiHeart />}
              label="Seçilmişlər"
              badge={wishlistCount}
              active={pathname === ROUTES.wishlist}
            />
            <NavIconLink
              href={ROUTES.basket}
              icon={<FiShoppingCart />}
              label="Səbət"
              badge={cartCount}
              active={pathname === ROUTES.basket}
            />

            <div className="w-px h-6 bg-brand-border mx-1.5 hidden sm:block" />

            {!loading && isAuthenticated && user ? (
              <Dropdown
                trigger={["click"]}
                placement="bottomRight"
                popupRender={() => (
                  <UserDropdownPanel
                    user={user}
                    onProfile={() => router.push(ROUTES.profile)}
                    onOrders={() => router.push(ROUTES.orders)}
                    onBasket={() => router.push(ROUTES.basket)}
                    onAdmin={() => router.push(ROUTES.admin)}
                    onLogout={handleLogout}
                  />
                )}
              >
                <button
                  type="button"
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl border border-transparent hover:border-brand-border hover:bg-brand-sand/50 transition-all cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-brand-dark text-brand-gold flex items-center justify-center text-xs font-bold shrink-0">
                    {(user?.name || "U")
                      .split(" ")
                      .filter(Boolean)
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase() || "U"}
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-brand-dark text-sm font-semibold leading-tight max-w-[7rem] truncate">
                      {(user?.name || "").split(" ")[0] || "İstifadəçi"}
                    </p>
                    <p className="text-brand-muted text-[11px] leading-tight">
                      {user?.group || "Hesabım"}
                    </p>
                  </div>
                  <FiChevronDown className="text-brand-muted text-sm hidden md:block" />
                </button>
              </Dropdown>
            ) : (
              <Link
                href={ROUTES.login}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-dark hover:bg-brand-gold text-brand-gold hover:text-brand-dark font-semibold text-sm transition-colors shadow-xs"
              >
                <FiUser className="text-base" />
                <span className="hidden sm:inline">Daxil ol</span>
              </Link>
            )}
          </nav>
        </div>
      </div>

      <div className="md:hidden px-4 sm:px-6 pb-3.5 border-t border-brand-border/70 pt-3 bg-brand-cream/60">
        <Suspense fallback={<div className="h-10 rounded-lg bg-brand-sand/50" />}>
          <SearchComponent />
        </Suspense>
      </div>
    </header>
  );
}

export default Header;
