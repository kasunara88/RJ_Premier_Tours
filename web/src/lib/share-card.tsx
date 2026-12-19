import "server-only";
import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { Photo } from "@/config/photos";

/**
 * Branded share image (1200×630) for link previews in WhatsApp, Facebook,
 * iMessage and the like: a photo, the RJ logo, a title and a few facts.
 * Saved as a JPEG under ~150 KB, because WhatsApp often skips larger images.
 */
export const shareCardSize = { width: 1200, height: 630 };
export const shareCardType = "image/jpeg";

const BRAND_950 = "#04212a";
const GOLD = "#e9c96b";

const publicFile = (...parts: string[]) => join(process.cwd(), "public", ...parts);

/** Static photo imports are served as /_next/static/media/<name>.<hash>.jpg; the original is public/images/stock/<name>.jpg. */
async function photoDataUrl(photo: Photo) {
  const name = basename(photo.src.src).split(".")[0];
  let file: Buffer;
  try {
    file = await readFile(publicFile("images", "stock", `${name}.jpg`));
  } catch {
    file = await readFile(publicFile("images", "stock", "galle.jpg"));
  }
  // Shrink first: the card only needs 1200px, and smaller input renders faster.
  const small = await sharp(file).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 80 }).toBuffer();
  return `data:image/jpeg;base64,${small.toString("base64")}`;
}

let logoCache: string | undefined;
async function logoDataUrl() {
  logoCache ??= `data:image/png;base64,${(await readFile(publicFile("brand", "rj-global-travels-logo.png"))).toString("base64")}`;
  return logoCache;
}

/**
 * Optional bold brand font. Drop PlusJakartaSans-Bold.ttf (Open Font License) into
 * public/fonts/ and the cards use it; without it they use the built-in font.
 */
let fontCache: Promise<{ name: string; data: Buffer; weight: 700; style: "normal" }[]> | undefined;
function brandFonts() {
  fontCache ??= readFile(publicFile("fonts", "PlusJakartaSans-Bold.ttf"))
    .then((data) => [{ name: "Jakarta", data, weight: 700 as const, style: "normal" as const }])
    .catch(() => []);
  return fontCache;
}

export async function shareCard({
  photo,
  eyebrow,
  title,
  facts = [],
  badge,
  footer = "Verified local tours · Real people on WhatsApp 24/7",
}: {
  photo: Photo;
  eyebrow: string;
  title: string;
  facts?: string[];
  /** Small gold pill top-right, e.g. "Private safari". */
  badge?: string;
  footer?: string;
}) {
  const [bg, logo, fonts] = await Promise.all([photoDataUrl(photo), logoDataUrl(), brandFonts()]);
  const titleSize = title.length > 48 ? 54 : title.length > 30 ? 64 : 76;

  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: fonts.length ? "Jakarta" : "sans-serif", backgroundColor: BRAND_950 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img only */}
        <img src={bg} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }} />
        <div
          style={{
            position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex",
            backgroundImage: "linear-gradient(90deg, rgba(4,33,42,0.94) 0%, rgba(4,33,42,0.8) 48%, rgba(4,33,42,0.15) 100%)",
          }}
        />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, display: "flex", backgroundImage: `linear-gradient(90deg, ${GOLD}, #bf4e17)` }} />

        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", padding: "54px 64px 62px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", backgroundColor: "white", borderRadius: 22, padding: "14px 22px", boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img only */}
              <img src={logo} alt="RJ Global Travels" width={300} height={86} />
            </div>
            {badge && (
              <div style={{ display: "flex", backgroundColor: GOLD, color: BRAND_950, fontSize: 26, fontWeight: 700, padding: "10px 24px", borderRadius: 999 }}>
                {badge}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}>
            <div style={{ display: "flex", color: GOLD, fontSize: 26, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase" }}>{eyebrow}</div>
            <div style={{ display: "flex", color: "white", fontSize: titleSize, fontWeight: 700, lineHeight: 1.08, marginTop: 14, textShadow: "0 4px 24px rgba(0,0,0,0.45)" }}>
              {title}
            </div>
            {facts.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 28 }}>
                {facts.map((f) => (
                  <div key={f} style={{ display: "flex", color: "white", fontSize: 26, padding: "10px 22px", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.3)" }}>
                    {f}
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: "flex", color: "rgba(255,255,255,0.75)", fontSize: 24, marginTop: 26 }}>{footer}</div>
          </div>
        </div>
      </div>
    ),
    { ...shareCardSize, fonts: fonts.length ? fonts : undefined },
  );

  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": shareCardType, "Cache-Control": "public, max-age=86400, immutable" },
  });
}
