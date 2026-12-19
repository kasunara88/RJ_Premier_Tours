/** Why a day is blocked. Only the team sees this. */
export const blockReasons = {
  viator: "Sold on Viator",
  "day-off": "Day off",
  other: "Other",
} as const;

export type BlockReason = keyof typeof blockReasons;

/** How far ahead days can be blocked. */
export const BLOCK_MONTHS_AHEAD = 18;
