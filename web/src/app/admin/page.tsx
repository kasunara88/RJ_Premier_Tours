import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function AdminHome() {
  return (
    <>
      <h1 className="font-display text-3xl text-brand-700">Admin dashboard</h1>
      <Link href="/admin/bookings" className="mt-6 flex max-w-sm items-center justify-between rounded-card bg-white p-5 shadow-sm hover:bg-sand-50">
        <span>
          <span className="block font-semibold">Bookings</span>
          <span className="text-sm text-ink/60">Confirm or cancel booking requests</span>
        </span>
        <ArrowRight className="size-5 text-brand-500" />
      </Link>
      <Link href="/admin/trip-requests" className="mt-4 flex max-w-sm items-center justify-between rounded-card bg-white p-5 shadow-sm hover:bg-sand-50">
        <span>
          <span className="block font-semibold">Trip requests</span>
          <span className="text-sm text-ink/60">Tailor-made trips from the Plan my trip form</span>
        </span>
        <ArrowRight className="size-5 text-brand-500" />
      </Link>
      <Link href="/admin/transfers" className="mt-4 flex max-w-sm items-center justify-between rounded-card bg-white p-5 shadow-sm hover:bg-sand-50">
        <span>
          <span className="block font-semibold">Airport transfers</span>
          <span className="text-sm text-ink/60">Transfer requests from Mattala and Katunayake</span>
        </span>
        <ArrowRight className="size-5 text-brand-500" />
      </Link>
      <Link href="/admin/reviews" className="mt-4 flex max-w-sm items-center justify-between rounded-card bg-white p-5 shadow-sm hover:bg-sand-50">
        <span>
          <span className="block font-semibold">Reviews</span>
          <span className="text-sm text-ink/60">Read guest reviews and hide abusive ones</span>
        </span>
        <ArrowRight className="size-5 text-brand-500" />
      </Link>
    </>
  );
}
