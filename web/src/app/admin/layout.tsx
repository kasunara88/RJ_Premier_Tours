import { signOut } from "@/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireRole } from "@/lib/auth-guards";
import { db } from "@/lib/db";

// Waits for the login check before rendering, so private content never flashes.
export const instant = false;

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/" });
}

// Every page under /admin is admin-only. NOTE: pages render in parallel with this
// layout, so every page that loads data must ALSO call requireRole() itself.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireRole("ADMIN", "/admin");

  // Sidebar badges: work waiting for the team.
  const [bookings, transfers, trips] = await Promise.all([
    db.booking.count({ where: { status: "PENDING" } }),
    db.transferRequest.count({ where: { status: "NEW" } }),
    db.tripRequest.count({ where: { status: "NEW" } }),
  ]);
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Colombo",
  }).format(new Date());

  return (
    <AdminShell
      counts={{ bookings, transfers, trips }}
      user={{ name: user.name ?? null, email: user.email ?? null }}
      signOut={signOutAction}
      today={today}
    >
      {children}
    </AdminShell>
  );
}
