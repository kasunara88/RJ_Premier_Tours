import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { SiteHeader, SiteHeaderSkeleton } from "@/components/site-header";
import { FloatingWhatsApp } from "@/components/whatsapp";
import { SiteFooter } from "@/components/site-footer";
import { ScrollReveal } from "@/components/scroll-reveal";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Absolute base for canonical links and share images. Set AUTH_URL to your https domain in production.
  metadataBase: new URL(process.env.AUTH_URL ?? "http://localhost:3000"),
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
      className={`${jakarta.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <Suspense fallback={<SiteHeaderSkeleton />}>
          <SiteHeader />
        </Suspense>
        {children}
        <SiteFooter />
        <FloatingWhatsApp />
        <ScrollReveal />
      </body>
    </html>
  );
}
