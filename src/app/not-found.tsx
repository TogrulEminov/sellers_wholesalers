"use client";

import Link from "next/link";
import { Button, Result } from "antd";
import { ROUTES } from "@/data/routes";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-brand-cream">
      <Result
        status="404"
        title="404 - Səhifə Tapılmadı"
        subTitle="Axtardığınız səhifə mövcud deyil, silinib və ya ünvan səhv daxil edilib."
        extra={
          <Link href={ROUTES.home}>
            <Button
              type="primary"
              size="large"
              className="bg-brand-gold! hover:bg-brand-copper! text-brand-dark!"
            >
              Ana səhifəyə qayıt
            </Button>
          </Link>
        }
      />
    </div>
  );
}
