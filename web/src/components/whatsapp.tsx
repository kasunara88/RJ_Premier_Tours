import { whatsappLink } from "@/lib/whatsapp";

export function WhatsAppIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.8h-.01a9.8 9.8 0 0 1-5-1.37l-.36-.21-3.72.97 1-3.62-.24-.37a9.8 9.8 0 0 1-1.5-5.22c0-5.42 4.41-9.83 9.84-9.83a9.77 9.77 0 0 1 9.83 9.84c0 5.42-4.41 9.83-9.84 9.83zm8.37-18.2A11.76 11.76 0 0 0 12.04.13C5.5.13.18 5.45.18 11.99c0 2.09.55 4.13 1.59 5.93L.08 24l6.23-1.63a11.84 11.84 0 0 0 5.73 1.46c6.54 0 11.86-5.32 11.86-11.86 0-3.17-1.23-6.15-3.47-8.39z" />
    </svg>
  );
}

const styles = {
  solid: "bg-[#25D366] text-white hover:bg-[#1ebe5b]",
  light: "bg-white text-brand-700 hover:bg-sand-50",
  outline: "text-[#128C7E] ring-1 ring-[#25D366]/50 hover:bg-[#25D366]/10",
};

/** A WhatsApp click-to-chat button. Renders nothing until the number is configured. */
export function WhatsAppButton({
  message,
  label = "WhatsApp us",
  variant = "solid",
  className = "",
  country,
}: {
  message?: string;
  label?: string;
  variant?: keyof typeof styles;
  className?: string;
  /** Country code of the tour/place, so Japan chats go to the Japan number. */
  country?: string | null;
}) {
  const href = whatsappLink(message, country);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-semibold transition ${styles[variant]} ${className}`}
    >
      <WhatsAppIcon /> {label}
    </a>
  );
}

/** Round chat button fixed to the corner of every page. */
export function FloatingWhatsApp() {
  const href = whatsappLink();
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with RJ Global Travels on WhatsApp"
      className="group fixed bottom-24 right-4 z-30 flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-lg transition hover:bg-[#1ebe5b] lg:bottom-6 lg:right-6"
    >
      <WhatsAppIcon className="size-7" />
      <span className="hidden pr-1 font-semibold lg:group-hover:inline">Chat with us</span>
    </a>
  );
}
