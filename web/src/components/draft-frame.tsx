/**
 * Wraps a section whose details are not confirmed yet. In development it adds
 * a visible "Draft" outline; production never renders drafts (see isVisible).
 */
export function DraftFrame({ draft, children }: { draft: boolean; children: React.ReactNode }) {
  if (!draft) return <>{children}</>;
  return (
    <div className="relative rounded-card outline-2 outline-offset-4 outline-dashed outline-gold-500">
      <p className="absolute -top-3 left-4 z-10 rounded-full bg-gold-500 px-3 py-0.5 text-xs font-semibold text-white shadow">
        Draft: only visible in development · edit src/config/business.ts
      </p>
      {children}
    </div>
  );
}
