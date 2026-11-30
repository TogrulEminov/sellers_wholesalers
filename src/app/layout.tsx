import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AppProviders } from "@/providers/AppProviders";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hürrem · B2B Topdan Satış",
  description: "Hürrem — Parfumeriya və aksesuar üzrə B2B topdan satış platforması",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="az"
      suppressHydrationWarning
      className={`${dmSans.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        style={{ backgroundColor: "#FAF7F2", margin: 0, minHeight: "100vh" }}
        className="min-h-full flex flex-col bg-brand-cream text-brand-dark antialiased"
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
