import Image from "next/image";
import Link from "next/link";
import logo from "../../public/brand/rj-global-travels-logo.png";

/** The RJ Global Travels logo (emblem from public/RJ_Premier_Tours_Travel_Logo.png, new wording). */
export function Logo({ className = "h-11 w-auto sm:h-14", link = true }: { className?: string; link?: boolean }) {
  const img = <Image src={logo} alt="RJ Global Travels" priority className={className} sizes="320px" />;
  return link ? (
    <Link href="/" aria-label="RJ Global Travels home" className="shrink-0">
      {img}
    </Link>
  ) : (
    img
  );
}
