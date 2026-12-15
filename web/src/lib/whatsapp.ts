/**
 * Click-to-chat links for the WhatsApp Business account.
 * Set NEXT_PUBLIC_WHATSAPP_NUMBER in .env (international format, e.g. 94771234567).
 * If it is not set, every WhatsApp button hides itself.
 */
const NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

export const whatsappEnabled = NUMBER.length >= 8;

export function whatsappLink(message = "Hi RJ Premier Tours! I'd like some help planning my trip.") {
  if (!whatsappEnabled) return null;
  return `https://wa.me/${NUMBER}?text=${encodeURIComponent(message)}`;
}

export function tourEnquiry(title: string, details?: { date?: string; guests?: number }) {
  const parts = [`Hi RJ Premier Tours! I'm interested in "${title}".`];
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
