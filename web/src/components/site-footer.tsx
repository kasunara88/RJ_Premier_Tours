import Link from "next/link";
import { BadgeCheck, Clock, Mail, MapPin, Phone, ShieldCheck, Wallet } from "lucide-react";
import { Logo } from "@/components/logo";
import { WhatsAppButton, WhatsAppIcon } from "@/components/whatsapp";
import { business, isVisible } from "@/config/business";
import { photos } from "@/config/photos";
import { whatsappDisplayNumber, whatsappLink } from "@/lib/whatsapp";
import { CurrencyPicker } from "@/components/currency-picker";

const explore = [
  { href: "/tours", label: "All tours" },
  { href: "/destinations", label: "Destinations" },
  { href: "/experiences", label: "Experiences" },
  { href: "/plan-trip", label: "Plan my trip" },
  { href: "/transfers", label: "Airport transfers" },
  { href: "/destinations/yala", label: "Yala" },
  { href: "/destinations/ella", label: "Ella" },
  { href: "/destinations/udawalawe", label: "Udawalawe" },
];

const promises = [
  { icon: Wallet, text: "Pay nothing to reserve" },
  { icon: ShieldCheck, text: "Free cancellation on every tour" },
  { icon: BadgeCheck, text: "Every tour checked by our team" },
];

export function SiteFooter() {
  const { contact, trust, policies } = business;
  const showContact = isVisible(contact);
  const showPolicies = isVisible(policies);
  const showTrust = isVisible(trust);
  const wa = whatsappLink();
  const waNumber = whatsappDisplayNumber();

  const help = [
    { href: "/about", label: "About us" },
    { href: "/contact", label: "Contact us" },
    showPolicies && { href: "/faq", label: "FAQ" },
    { href: "/account", label: "My bookings" },
  ].filter(Boolean) as { href: string; label: string }[];

  const legal = showPolicies
    ? [
        { href: "/cancellation-policy", label: "Cancellation policy" },
        { href: "/terms", label: "Terms & conditions" },
        { href: "/privacy", label: "Privacy policy" },
      ]
    : [];

  const social = showContact
    ? (Object.entries(contact.social).filter(([, url]) => url) as [string, string][])
    : [];

  const credits = [
    trust.sltdaLicence && `SLTDA licence ${trust.sltdaLicence}`,
    trust.company && `${trust.company.name} · Reg. ${trust.company.regNo}`,
  ].filter(Boolean);

  return (
    <footer className="bg-brand-950 text-white/75">
      {/* Promise band */}
      <div className="border-b border-white/10">
        <ul className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-10 gap-y-3 px-5 py-5 text-sm sm:px-8 lg:justify-between">
          {promises.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon className="size-4 text-gold-300" /> {text}
            </li>
          ))}
          {wa && (
            <li>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-white hover:text-gold-300">
                <WhatsAppIcon className="size-4 text-[#25D366]" /> Questions? Chat with a local
              </a>
            </li>
          )}
        </ul>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="col-span-2 max-w-sm lg:col-span-1">
          <span className="inline-block rounded-2xl bg-white px-3 py-2">
            <Logo className="h-12 w-auto" />
          </span>
          <p className="mt-5">
            Hand-checked tours across Sri Lanka, with clear prices and a local team on WhatsApp from the moment you book.
          </p>

          <ul className="mt-6 space-y-3 text-sm">
            {waNumber && wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-white">
                  <WhatsAppIcon className="size-4 shrink-0 text-[#25D366]" /> {waNumber}
                </a>
              </li>
            )}
            {showContact && contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="flex items-center gap-3 hover:text-white">
                  <Mail className="size-4 shrink-0 text-gold-300" /> {contact.email}
                </a>
              </li>
            )}
            {showContact && contact.phone && (
              <li>
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 hover:text-white">
                  <Phone className="size-4 shrink-0 text-gold-300" /> {contact.phone}
                </a>
              </li>
            )}
            {showContact && contact.address && (
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-300" /> {contact.address.join(", ")}
              </li>
            )}
            {showContact && (
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-gold-300" /> {contact.hours}
              </li>
            )}
          </ul>
          <WhatsAppButton label="Chat with us" className="mt-6 rounded-full! px-5" />
        </div>

        <FooterLinks title="Explore" links={explore} />
        <FooterLinks title="Help" links={help} />
        {legal.length > 0 && <FooterLinks title="Policies" links={legal} />}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 text-xs text-white/50 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            {showTrust && credits.length > 0 && (
              <p className="flex items-center gap-1.5 text-white/70">
                <BadgeCheck className="size-3.5 text-gold-300" /> {credits.join(" · ")}
              </p>
            )}
            <p>© RJ Global Travels. Made in Sri Lanka.</p>
          </div>
          <CurrencyPicker dark placement="up" align="left" />
          {social.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {social.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="rounded-full px-3 py-1.5 capitalize ring-1 ring-white/20 transition hover:bg-white hover:text-brand-950">
                    {name === "tiktok" ? "TikTok" : name === "youtube" ? "YouTube" : name}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p>
            Photos from{" "}
            <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Unsplash</a>
            {" "}by {Object.values(photos).map((p) => p.credit).filter((c, i, a) => a.indexOf(c) === i).join(", ")}. Video from{" "}
            <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Pexels</a>.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="transition hover:text-white">{l.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
