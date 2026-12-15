import Link from "next/link";
import type { LucideIcon } from "lucide-react";

/** Title row at the top of every admin page. */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-ink/55">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Segmented status filter with counts, e.g. New (3) · Confirmed (1). */
export function StatusTabs<S extends string>({
  tabs,
  current,
  href,
  countOf,
  label,
}: {
  tabs: { status: S; label: string }[];
  current: S;
  href: (status: S) => string;
  countOf: (status: S) => number;
  label: string;
}) {
  return (
    <nav aria-label={label} className="mt-6 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div className="inline-flex gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-ink/5">
        {tabs.map((t) => {
          const on = t.status === current;
          const n = countOf(t.status);
          return (
            <Link key={t.status} href={href(t.status)} aria-current={on ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition ${
                on ? "bg-brand-950 text-white shadow" : "text-ink/60 hover:bg-ink/5 hover:text-ink"
              }`}>
              {t.label}
              <span className={`rounded-md px-1.5 text-xs tabular-nums ${on ? "bg-white/15" : "bg-ink/5"}`}>{n}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** White rounded box for admin content. */
export function Panel({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl bg-white shadow-sm ring-1 ring-ink/5 ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-ink/5 px-5 py-4">
          <h2 className="font-semibold text-ink">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text?: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-2xl bg-white px-6 py-14 text-center shadow-sm ring-1 ring-ink/5">
      <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><Icon className="size-6" /></span>
      <p className="mt-4 font-semibold text-ink">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-ink/55">{text}</p>}
    </div>
  );
}

const tones = {
  neutral: "bg-ink/5 text-ink/70",
  brand: "bg-brand-50 text-brand-700",
  gold: "bg-gold-300/25 text-gold-700",
  coral: "bg-coral-500/10 text-coral-600",
  green: "bg-palm-600/10 text-palm-600",
};

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof tones; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

/** Loading placeholder for a page's data. */
export function PanelSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="mt-6 space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-2xl bg-white ring-1 ring-ink/5" />
      ))}
    </div>
  );
}
