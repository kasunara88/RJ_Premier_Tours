"use client";

import { createContext, use, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MapPin, Pause, Play, Plane } from "lucide-react";
import type { CountryCode } from "@/config/countries";

/**
 * The home hero's "airport to anywhere" journey: a short looping video
 * (plane window → road → tea hills → Ella train → Sigiriya) and a route chip
 * that names each place as it appears, with the drive time from the airport.
 *
 * The still photo stays underneath. The video only loads when it should:
 * not with reduced motion, not on Save-Data or 2G, and the right file for the
 * screen shape (16:9 for landscape and tablet-or-wider screens, a 9:16 crop for phones).
 */

type HeroClip = {
  wide: string;
  tall: string;
  /** Stock footage: link to its source. */
  credit?: string;
  /** Our own footage: said in the corner instead of a credit. */
  caption?: string;
};

/** Sri Lanka: the stock journey below. Japan: our own clip of the river at Arashiyama. */
export const heroClips: Record<CountryCode, HeroClip> = {
  LK: {
    wide: "/videos/hero-journey.mp4",
    tall: "/videos/hero-journey-mobile.mp4",
    credit: "https://www.pexels.com/search/videos/sri%20lanka/",
  },
  JP: {
    wide: "/videos/japan-arashiyama.mp4",
    tall: "/videos/japan-arashiyama-mobile.mp4",
    caption: "Arashiyama, Kyoto · filmed by our team",
  },
};

/** Scenes in the video, with the second each one starts. Drive times are from Colombo Airport (CMB). */
const SCENES = [
  { at: 0, place: null, drive: null },
  { at: 2.9, place: "Kandy", drive: "3h" },
  { at: 5.9, place: "Nuwara Eliya", drive: "5h" },
  { at: 8.7, place: "Ella", drive: "6h 30m" },
  { at: 11.7, place: "Sigiriya", drive: "3h 30m" },
] as const;

type Source = "pending" | "wide" | "tall" | "still" | "reduced";

type HeroMotion = {
  source: Source;
  scene: number;
  setScene: (i: number) => void;
  paused: boolean;
  togglePaused: () => void;
};

const HeroMotionContext = createContext<HeroMotion | null>(null);

function useHeroMotion() {
  const ctx = use(HeroMotionContext);
  if (!ctx) throw new Error("Hero video parts must sit inside <HeroMotionProvider>");
  return ctx;
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(reducedMotionQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function pickSource(): Source {
  if (window.matchMedia(reducedMotionQuery).matches) return "reduced";
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData || /2g/.test(conn?.effectiveType ?? "")) return "still";
  return window.matchMedia("(min-aspect-ratio: 1/1), (min-width: 768px)").matches ? "wide" : "tall";
}

export function HeroMotionProvider({ children }: { children: React.ReactNode }) {
  // Decided in the browser only; the server always renders the still photo.
  const source = useSyncExternalStore(subscribe, pickSource, () => "pending" as const);
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);

  // No video (Save-Data, slow network): still walk through the routes on a timer.
  useEffect(() => {
    if (source !== "still" || paused) return;
    const id = window.setInterval(() => setScene((i) => (i % (SCENES.length - 1)) + 1), 4000);
    return () => window.clearInterval(id);
  }, [source, paused]);

  // Reduced motion: one fixed route, nothing changes on its own.
  const shownScene = source === "reduced" ? SCENES.length - 1 : source === "still" && scene === 0 ? 1 : scene;

  return (
    <HeroMotionContext
      value={{ source, scene: shownScene, setScene, paused, togglePaused: () => setPaused((p) => !p) }}
    >
      {children}
    </HeroMotionContext>
  );
}

/** The background video layer. Sits between the photo and the dark overlays. */
export function HeroVideo({ code }: { code: CountryCode }) {
  const clip = heroClips[code];
  const { source, setScene, paused } = useHeroMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const src = source === "wide" ? clip.wide : source === "tall" ? clip.tall : null;

  // Play/pause from the button, and stop while the hero is scrolled out of view.
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let onScreen = true;
    const sync = () => {
      if (paused || !onScreen) video.pause();
      else video.play().catch(() => {});
    };
    sync();
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(video);
    return () => io.disconnect();
  }, [paused, src]);

  if (!src) return null;

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      autoPlay
      preload="auto"
      aria-hidden
      tabIndex={-1}
      disablePictureInPicture
      onPlaying={() => setReady(true)}
      onTimeUpdate={(e) => {
        const t = e.currentTarget.currentTime;
        let i = 0;
        while (i + 1 < SCENES.length && t >= SCENES[i + 1].at) i++;
        setScene(i);
      }}
      className={`absolute inset-0 -z-10 size-full object-cover transition-opacity duration-1000 ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}

/** "✈ Colombo Airport ··· 📍 Ella · 6h 30m" — names the place on screen. */
export function RouteChip({ className = "" }: { className?: string }) {
  const { source, scene } = useHeroMotion();
  if (source === "pending") return null;
  const s = SCENES[scene];

  return (
    <div
      className={`inline-flex max-w-full items-center gap-2 rounded-full sm:gap-2.5 border border-white/20 bg-brand-950/50 py-2 pr-4 pl-2 text-sm [text-shadow:none] backdrop-blur-md ${className}`}
    >
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gold-300 text-brand-950">
        <Plane className="size-3.5" />
      </span>
      {s.place === null ? (
        <span key="landing" className="font-medium motion-safe:animate-[route-in_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">
          Touching down in Colombo
        </span>
      ) : (
        <>
          <span className="whitespace-nowrap text-white/75">
            <span className="hidden sm:inline">Colombo </span>Airport
          </span>
          <svg
            key={`line-${scene}`}
            aria-hidden
            viewBox="0 0 48 8"
            className="h-2 w-8 shrink-0 text-gold-300 motion-safe:animate-[route-draw_0.9s_cubic-bezier(0.22,1,0.36,1)_both] sm:w-12"
          >
            <line x1="1" y1="4" x2="47" y2="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="0.1 5" />
          </svg>
          <span
            key={`place-${scene}`}
            className="flex items-center gap-1.5 whitespace-nowrap motion-safe:animate-[route-in_0.5s_0.35s_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            <MapPin className="size-4 text-gold-300" />
            <span className="font-semibold">{s.place}</span>
            <span className="text-white/65">· {s.drive}</span>
          </span>
        </>
      )}
    </div>
  );
}

/** Bottom-right corner: who made the footage, and the pause button. */
export function HeroMediaFooter({ code, photoCredit, photoUrl }: { code: CountryCode; photoCredit: string; photoUrl: string }) {
  const clip = heroClips[code];
  const { source, paused, togglePaused } = useHeroMotion();
  const isVideo = source === "wide" || source === "tall";
  // Without the video, only Sri Lanka still has something moving: the route chip.
  const moving = isVideo || (source === "still" && code === "LK");

  return (
    <div className="absolute right-4 bottom-12 flex items-center gap-3 sm:right-8 lg:right-28">
      {clip.caption ? (
        <span className="text-[11px] text-white/70">{clip.caption}</span>
      ) : isVideo ? (
        <a href={clip.credit} target="_blank" rel="noopener noreferrer" className="text-[11px] text-white/55 hover:text-white">
          Video: Pexels
        </a>
      ) : (
        <a href={photoUrl} target="_blank" rel="noopener noreferrer" className="text-[11px] text-white/55 hover:text-white">
          Photo: {photoCredit} / Unsplash
        </a>
      )}
      {moving && (
        <button
          type="button"
          onClick={togglePaused}
          aria-pressed={paused}
          aria-label={`${paused ? "Play" : "Pause"} background ${isVideo ? "video" : "animation"}`}
          className="grid size-8 place-items-center rounded-full border border-white/25 bg-brand-950/40 text-white/80 backdrop-blur transition hover:bg-white/15 hover:text-white"
        >
          {paused ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5 fill-current" />}
        </button>
      )}
    </div>
  );
}
