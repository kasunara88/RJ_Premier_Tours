import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  Route,
  Ticket,
  HelpCircle,
  ShieldCheck,
} from "lucide-react";
import { business, isVisible, replyPromise } from "@/config/business";
import { photos } from "@/config/photos";
import { PageHero } from "@/components/info-page";
import { DraftFrame } from "@/components/draft-frame";
import { WhatsAppIcon } from "@/components/whatsapp";
import { whatsappDisplayNumber, whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact us",
  description:
    "Talk to our local team on WhatsApp, by email or phone. We reply fast and help before, during and after your trip.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const c = business.contact;
  const showContact = isVisible(c);
  const wa = whatsappLink();
  const waNumber = whatsappDisplayNumber();

  const channels = [
    showContact &&
      c.email && {
        icon: Mail,
        label: "Email",
        value: c.email,
        href: `mailto:${c.email}`,
        note: "For longer questions and documents",
      },
    showContact &&
      c.phone && {
        icon: Phone,
        label: "Call us",
        value: c.phone,
        href: `tel:${c.phone.replace(/\s/g, "")}`,
        note: c.hours,
      },
    showContact &&
      c.address && {
        icon: MapPin,
        label: "Our office",
        value: c.address.join(", "),
        href: c.mapUrl,
        note: c.mapUrl ? "Open in Google Maps" : "Visits by appointment",
      },
  ].filter(Boolean) as {
    icon: typeof Mail;
    label: string;
    value: string;
    href: string | null;
    note: string;
  }[];

  const showPolicies = isVisible(business.policies);
  const shortcuts = [
    { href: "/account", icon: Ticket, title: "Check a booking", text: "Your reference, times and pickup" },
    showPolicies && { href: "/faq", icon: HelpCircle, title: "Quick answers", text: "Payments, pickups, what to wear" },
    showPolicies && { href: "/cancellation-policy", icon: ShieldCheck, title: "Cancel or change", text: "How free cancellation works" },
    { href: "/plan-trip", icon: Route, title: "Plan a whole trip", text: "A free tailor-made itinerary" },
  ].filter(Boolean) as { href: string; icon: typeof Ticket; title: string; text: string }[];

  return (
    <main className="flex-1 bg-sand-50">
      <PageHero
        photo={photos.galle}
        crumb="Contact"
        href="/contact"
        eyebrow="Contact us"
        title="Talk to a real person"
        accent="who lives there"
        intro={`No call centres, no bots. Message our local team and you'll usually hear back ${replyPromise()}.`}
      />

      <div
        className={`relative mx-auto -mt-16 grid max-w-6xl gap-6 px-5 pb-20 sm:px-8 ${showContact ? "lg:grid-cols-[1.1fr_1fr]" : "max-w-3xl"}`}
      >
        {/* WhatsApp: the fastest way */}
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col justify-between overflow-hidden rounded-card bg-[#128C7E] p-8 text-white shadow-xl transition hover:-translate-y-1 sm:p-10"
          >
            <WhatsAppIcon className="absolute -right-8 -bottom-10 size-56 text-white/10 transition group-hover:rotate-6" />
            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full rounded-full bg-[#25D366] opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-[#25D366]" />
                </span>
                Fastest way to reach us
              </p>
              <h2 className="mt-5 text-3xl sm:text-4xl">Chat on WhatsApp</h2>
              <p className="mt-2 max-w-sm text-white/80">
                Questions, bookings, pickups, changes on the day. Usually
                answered {replyPromise()}.
              </p>
            </div>
            <div className="relative mt-10 flex flex-wrap items-center justify-between gap-4">
              {waNumber && (
                <span className="text-xl font-semibold tracking-wide">
                  {waNumber}
                </span>
              )}
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-[#128C7E]">
                <WhatsAppIcon className="size-5" /> Start chat{" "}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </span>
            </div>
          </a>
        )}

        {showContact && (
          <div className="flex flex-col gap-4">
            <DraftFrame draft={!c.published}>
              <ul className="divide-y divide-ink/5 rounded-card bg-white shadow-sm ring-1 ring-ink/5">
                {channels.map(({ icon: Icon, label, value, href, note }) => {
                  const body = (
                    <>
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-ink/45">
                          {label}
                        </span>
                        <span className="block font-semibold break-words text-ink">
                          {value}
                        </span>
                        <span className="block text-sm text-ink/55">
                          {note}
                        </span>
                      </span>
                    </>
                  );
                  return (
                    <li key={label}>
                      {href ? (
                        <a
                          href={href}
                          target={
                            href.startsWith("http") ? "_blank" : undefined
                          }
                          rel="noopener noreferrer"
                          className="flex items-center gap-4 p-5 transition hover:bg-sand-50"
                        >
                          {body}
                        </a>
                      ) : (
                        <div className="flex items-center gap-4 p-5">
                          {body}
                        </div>
                      )}
                    </li>
                  );
                })}
                <li className="flex items-center gap-4 p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-300/30 text-gold-700">
                    <Clock className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-ink/45">
                      When we reply
                    </span>
                    <span className="block font-semibold text-ink">
                      {c.hours}
                    </span>
                    <span className="block text-sm text-ink/55">
                      Outside these hours? Leave a message and we&apos;ll reply
                      first thing.
                    </span>
                  </span>
                </li>
              </ul>
            </DraftFrame>
          </div>
        )}
      </div>

      <section
        aria-labelledby="shortcuts-heading"
        className="mx-auto max-w-6xl px-5 pb-24 sm:px-8"
      >
        <h2
          id="shortcuts-heading"
          className="text-2xl text-brand-900 sm:text-3xl"
        >
          Maybe you&apos;re looking for
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shortcuts.map(({ href, icon: Icon, title, text }) => (
            <li key={href}>
              <Link
                href={href}
                className="group flex h-full flex-col rounded-card bg-white p-5 shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <Icon className="size-6 text-coral-500" />
                <span className="mt-3 flex items-center gap-1 font-semibold text-ink">
                  {title}{" "}
                  <ArrowRight className="size-4 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
                </span>
                <span className="mt-1 text-sm text-ink/60">{text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
