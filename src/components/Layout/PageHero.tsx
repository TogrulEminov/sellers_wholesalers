"use client";

import type { ReactNode } from "react";
import { FiShield, FiTag, FiTruck } from "react-icons/fi";

const DEFAULT_HIGHLIGHTS = [
  { icon: <FiTag />, label: "Topdan qiymətlər" },
  { icon: <FiTruck />, label: "Sürətli çatdırılma" },
  { icon: <FiShield />, label: "Etibarlı tərəfdaşlıq" },
];

interface Props {
  eyebrow?: string;
  title: string;
  subtitle: string;
  highlights?: { icon: ReactNode; label: string }[];
}

export default function PageHero({
  eyebrow = "Hürrem B2B",
  title,
  subtitle,
  highlights = DEFAULT_HIGHLIGHTS,
}: Props) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-brand-dark text-white border border-brand-gold/20 shadow-[0_14px_40px_rgba(22,20,18,0.12)] mb-8">
      {/* İncə qızılı parıltı aksenti */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full opacity-25 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(212,150,42,0.55) 0%, rgba(212,150,42,0) 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-brand-gold/45 to-transparent"
      />

      {/* Loqo watermark */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-png.png"
        alt=""
        aria-hidden
        className="absolute right-6 sm:right-10 top-1/2 -translate-y-1/2 h-24 sm:h-36 w-auto object-contain opacity-[0.14] pointer-events-none select-none hidden sm:block"
      />

      <div className="relative px-6 py-8 sm:px-10 sm:py-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-3 py-1 mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-gold" />
          <span className="text-brand-gold-light text-[11px] font-bold uppercase tracking-[0.2em]">
            {eyebrow}
          </span>
        </div>

        <h2 className="text-white font-bold text-2xl sm:text-3xl lg:text-[34px] leading-tight mb-2.5 max-w-xl tracking-tight">
          {title}
        </h2>
        <p className="text-white/70 text-sm sm:text-base max-w-xl mb-6 leading-relaxed">
          {subtitle}
        </p>

        {highlights.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 border-t border-white/10">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2 text-xs sm:text-sm font-medium text-white/90"
              >
                <span className="text-brand-gold text-base">{item.icon}</span>
                {item.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
