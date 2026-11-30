"use client";

import Link from "next/link";
import { Button, Result } from "antd";
import { ROUTES } from "@/data/routes";

export function ForbiddenPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6 bg-white rounded-xl border border-brand-border">
      <Result
        status="403"
        title="403 - Giriş Qadağandır"
        subTitle="Bu səhifəyə daxil olmaq üçün tələb olunan istifadəçi roluna və ya icazəyə malik deyilsiniz."
        extra={
          <Link href={ROUTES.home}>
            <Button
              type="primary"
              size="large"
              className="bg-brand-dark! hover:bg-brand-darker! text-white!"
            >
              Ana səhifəyə qayıt
            </Button>
          </Link>
        }
      />
    </div>
  );
}

export default ForbiddenPage;
