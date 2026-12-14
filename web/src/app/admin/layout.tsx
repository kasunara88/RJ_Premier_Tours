import { requireRole } from "@/lib/auth-guards";

// Waits for the login check before rendering, so private content never flashes.
export const instant = false;

// Every page under /admin is admin-only. NOTE: pages render in parallel with this
// layout, so every page that loads data must ALSO call requireRole() itself.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireRole("ADMIN", "/admin");
  return <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">{children}</div>;
}
