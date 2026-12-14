import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Suspense } from "react";
import { SiteHeader, SiteHeaderSkeleton } from "@/components/site-header";
import { FloatingWhatsApp } from "@/components/whatsapp";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "RJ Premier Tours — Verified tours, real local support",
    template: "%s | RJ Premier Tours",
  },
  description:
    "Book hand-checked tours and experiences with transparent pricing, flexible cancellation and 24/7 local support.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <Suspense fallback={<SiteHeaderSkeleton />}>
          <SiteHeader />
        </Suspense>
        {children}
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
