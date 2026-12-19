/**
 * Click-to-chat links for the WhatsApp Business account.
 * Set NEXT_PUBLIC_WHATSAPP_NUMBER in .env (international format, e.g. 94771234567).
 * If it is not set, every WhatsApp button hides itself.
 *
 * Japan tours can go to a different number (e.g. your brother's):
 * NEXT_PUBLIC_WHATSAPP_NUMBER_JP. If it's not set, the main number is used.
 */
const digits = (v: string | undefined) => (v ?? "").replace(/\D/g, "");
const NUMBER = digits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);
// Written out in full: Next.js only inlines NEXT_PUBLIC_ variables it can see literally.
const COUNTRY_NUMBERS: Record<string, string> = {
  JP: digits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER_JP),
};

export const whatsappEnabled = NUMBER.length >= 8;

/** The number for a country (its own if set, otherwise the main one). */
function numberFor(country?: string | null) {
  const own = country ? COUNTRY_NUMBERS[country] : "";
  return own && own.length >= 8 ? own : NUMBER;
}

export function whatsappLink(message = "Hi RJ Global Travels! I'd like some help planning my trip.", country?: string | null) {
  if (!whatsappEnabled) return null;
  return `https://wa.me/${numberFor(country)}?text=${encodeURIComponent(message)}`;
}

export function tourEnquiry(title: string, details?: { date?: string; guests?: number }) {
  const parts = [`Hi RJ Global Travels! I'm interested in "${title}".`];
  if (details?.date) parts.push(`Date: ${details.date}.`);
  if (details?.guests) parts.push(`Guests: ${details.guests}.`);
  parts.push("Could you help me with this?");
  return parts.join(" ");
}

/** The WhatsApp number for display, e.g. "+94 70 246 5677". null when not configured. */
export function whatsappDisplayNumber() {
  if (!whatsappEnabled) return null;
  const sl = NUMBER.match(/^94(\d{2})(\d{3})(\d{4})$/);
  return sl ? `+94 ${sl[1]} ${sl[2]} ${sl[3]}` : `+${NUMBER}`;
}
