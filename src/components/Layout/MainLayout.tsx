import type { ReactNode } from "react";
import { Header } from "./Header";
import Footer from "./Footer";

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-cream flex flex-col">
      <Header />
      <main className="flex-1 min-w-0">{children}</main>
      <Footer />
    </div>
  );
}

export default MainLayout;
