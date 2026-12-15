import { Suspense } from "react";
import { SiteHeader, SiteHeaderSkeleton } from "@/components/site-header";
import { FloatingWhatsApp } from "@/components/whatsapp";
import { SiteFooter } from "@/components/site-footer";
import { ScrollReveal } from "@/components/scroll-reveal";
import { CurrencyProvider } from "@/components/currency";
import { getRates } from "@/lib/exchange-rates";

/** The public website around a page: header, footer, WhatsApp button and scroll animations. */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const rates = await getRates();
  return (
    <CurrencyProvider rates={rates}>
      <Suspense fallback={<SiteHeaderSkeleton />}>
        <SiteHeader />
      </Suspense>
      {children}
      <SiteFooter />
      <FloatingWhatsApp />
      <ScrollReveal />
    </CurrencyProvider>
  );
}
