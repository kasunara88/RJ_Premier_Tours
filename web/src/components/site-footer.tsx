import Link from "next/link";
import { Logo } from "@/components/logo";
import { WhatsAppButton } from "@/components/whatsapp";
import { photos } from "@/config/photos";

const explore = [
  { href: "/tours", label: "All tours" },
  { href: "/destinations", label: "Destinations" },
  { href: "/experiences", label: "Experiences" },
  { href: "/plan-trip", label: "Plan my trip" },
  { href: "/destinations/sigiriya", label: "Sigiriya" },
  { href: "/destinations/kandy", label: "Kandy" },
  { href: "/destinations/ella", label: "Ella" },
  { href: "/destinations/galle", label: "Galle" },
];

const help = [
  { href: "/#guide", label: "Meet your guide" },
  { href: "/account", label: "My bookings" },
  { href: "/sign-in", label: "Sign in" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-ink/5 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo className="h-14 w-auto" />
          <p className="mt-4 text-ink/65">
            Hand-checked tours across Sri Lanka, with clear prices and a local team on WhatsApp from the moment you book.
          </p>
          <WhatsAppButton variant="outline" label="Chat with us" className="mt-5 rounded-full!" />
        </div>
        <FooterLinks title="Explore" links={explore} />
        <FooterLinks title="Help" links={help} />
      </div>
      <div className="border-t border-ink/5">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-5 py-6 text-xs text-ink/50 sm:px-8">
          <p>© RJ Premier Tours. Made in Sri Lanka.</p>
          <p>
            Photos from{" "}
            <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">Unsplash</a>
            {" "}by {Object.values(photos).map((p) => p.credit).filter((c, i, a) => a.indexOf(c) === i).join(", ")}.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-700">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-ink/70 transition hover:text-brand-700">{l.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
