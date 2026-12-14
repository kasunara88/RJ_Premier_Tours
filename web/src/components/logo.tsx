import Image from "next/image";
import Link from "next/link";
import logo from "../../public/brand/rj-premier-tours-logo.png";

/** The RJ Premier Tours logo (cropped from public/RJ_Premier_Tours_Travel_Logo.png). */
export function Logo({ className = "h-11 w-auto sm:h-14", link = true }: { className?: string; link?: boolean }) {
  const img = <Image src={logo} alt="RJ Premier Tours" priority className={className} sizes="320px" />;
  return link ? (
    <Link href="/" aria-label="RJ Premier Tours home" className="shrink-0">
      {img}
    </Link>
  ) : (
    img
  );
}
