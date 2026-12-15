import { SiteChrome } from "@/components/site-chrome";
import SiteNotFound, { metadata } from "./(site)/not-found";

export { metadata };

/** Unknown addresses: the site's 404 page, with the website header and footer around it. */
export default function NotFound() {
  return (
    <SiteChrome>
      <SiteNotFound />
    </SiteChrome>
  );
}
