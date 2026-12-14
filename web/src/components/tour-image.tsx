import Image from "next/image";
import { Compass, Landmark, Mountain, Trees, Waves, type LucideIcon } from "lucide-react";
import { tourPhotos } from "@/config/photos";

const icons: Record<string, LucideIcon> = { landmark: Landmark, trees: Trees, mountain: Mountain, waves: Waves };

export function imageUrl(key: string) {
  const base = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
  return base ? `${base.replace(/\/$/, "")}/${key}` : null;
}

/**
 * A tour photo: the uploaded one (R2) if there is one, otherwise a stand-in
 * stock photo for that tour, otherwise a branded placeholder.
 * The parent must be `relative` and sized.
 */
export function TourImage({
  image,
  slug,
  icon,
  title,
  sizes,
  priority,
  className = "object-cover",
}: {
  image: { key: string; alt: string } | null;
  slug?: string;
  icon?: string | null;
  title: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const src = image ? imageUrl(image.key) : null;
  if (src && image) {
    return <Image src={src} alt={image.alt} fill sizes={sizes} priority={priority} className={className} />;
  }

  const stock = slug ? tourPhotos[slug] : undefined;
  if (stock) {
    return <Image src={stock.src} alt={stock.alt} fill sizes={sizes} priority={priority} placeholder="blur" className={className} />;
  }

  const Icon = (icon && icons[icon]) || Compass;
  return (
    <div
      role="img"
      aria-label={title}
      className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-500 via-brand-700 to-brand-900"
    >
      <Icon className="size-16 text-white/25" strokeWidth={1.25} />
    </div>
  );
}
