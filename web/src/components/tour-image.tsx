import Image from "next/image";
import { Compass, Landmark, Mountain, Trees, Waves, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = { landmark: Landmark, trees: Trees, mountain: Mountain, waves: Waves };

export function imageUrl(key: string) {
  const base = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
  return base ? `${base.replace(/\/$/, "")}/${key}` : null;
}

/**
 * A tour photo from R2, or a branded placeholder until real photos are uploaded.
 * The parent must be `relative` and sized.
 */
export function TourImage({
  image,
  icon,
  title,
  sizes,
  priority,
}: {
  image: { key: string; alt: string } | null;
  icon?: string | null;
  title: string;
  sizes: string;
  priority?: boolean;
}) {
  const src = image ? imageUrl(image.key) : null;
  if (src && image) {
    return <Image src={src} alt={image.alt} fill sizes={sizes} priority={priority} className="object-cover" />;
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
