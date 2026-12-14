/**
 * The single source of truth for booking prices. Used by the booking panel
 * (to display) and by the server (to charge), so the two can never disagree.
 * Amounts are in the tour's currency, in major units (e.g. dollars).
 */
export type PriceInput = {
  adults: number;
  children: number;
  adultPrice: number;
  childPrice: number | null; // null = same as adult
  extras: { name: string; price: number; perGuest: boolean }[];
  depositPercent: number | null;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculatePrice(input: PriceInput) {
  const guests = input.adults + input.children;
  const childUnit = input.childPrice ?? input.adultPrice;

  const lines = [
    { label: `${input.adults} × Adult`, amount: round2(input.adults * input.adultPrice) },
    ...(input.children > 0 ? [{ label: `${input.children} × Child`, amount: round2(input.children * childUnit) }] : []),
    ...input.extras.map((e) => ({
      label: e.perGuest ? `${e.name} × ${guests}` : e.name,
      amount: round2(e.price * (e.perGuest ? guests : 1)),
    })),
  ];

  const total = round2(lines.reduce((s, l) => s + l.amount, 0));
  const deposit = input.depositPercent ? Math.ceil((total * input.depositPercent) / 100) : null;

  return { lines, total, deposit, payLater: deposit ? round2(total - deposit) : 0 };
}
