import { Suspense } from "react";
import { SiteHeader, SiteHeaderSkeleton } from "@/components/site-header";
import { FloatingWhatsApp } from "@/components/whatsapp";
import { SiteFooter } from "@/components/site-footer";
import { ScrollReveal } from "@/components/scroll-reveal";

/** The public website around a page: header, footer, WhatsApp button and scroll animations. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<SiteHeaderSkeleton />}>
        <SiteHeader />
      </Suspense>
      {children}
      <SiteFooter />
      <FloatingWhatsApp />
      <ScrollReveal />
    </>
  );
}
