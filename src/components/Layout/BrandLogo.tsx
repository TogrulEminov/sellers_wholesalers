"use client";

import Link from "next/link";
import { ROUTES } from "@/data/routes";

interface Props {
  imageClassName?: string;
  className?: string;
  asLink?: boolean;
}

export default function BrandLogo({
  imageClassName = "h-10 sm:h-11",
  className = "",
  asLink = true,
}: Props) {
  const content = (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/logo-png.png"
      alt="Hürrem"
      className={`${imageClassName} w-auto object-contain rounded-md`}
    />
  );

  if (!asLink) {
    return (
      <span className={`flex items-center gap-2.5 shrink-0 ${className}`}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={ROUTES.home}
      className={`flex items-center gap-2.5 shrink-0 ${className}`}
      aria-label="Hürrem — ana səhifə"
    >
      {content}
    </Link>
  );
}
