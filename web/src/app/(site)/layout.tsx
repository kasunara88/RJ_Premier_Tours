import { SiteChrome } from "@/components/site-chrome";

/** Every public page: the website header and footer. (/admin has its own app layout.) */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteChrome>{children}</SiteChrome>;
}
