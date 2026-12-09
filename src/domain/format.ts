const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  currencyDisplay: 'narrowSymbol',
  maximumFractionDigits: 0,
});

export const formatNaira = (value: number) => naira.format(Math.round(value));

/** "₦12.5m" style for headings and compact lists. Rounds down so it never overstates. */
export function formatNairaShort(value: number): string {
  if (value >= 1_000_000_000) return `₦${trim(value / 1_000_000_000)}bn`;
  if (value >= 1_000_000) return `₦${trim(value / 1_000_000)}m`;
  return formatNaira(value);
}

/** For cards and headings where there is room: ₦38 million. */
export function formatNairaWords(value: number): string {
  if (value >= 1_000_000_000) return `₦${trim(value / 1_000_000_000)} billion`;
  if (value >= 1_000_000) return `₦${trim(value / 1_000_000)} million`;
  return formatNaira(value);
}

const trim = (n: number) => String(Math.floor(n * 10) / 10);

/** Reads "450,000" or "₦450000" as 450000. Anything unreadable is 0. */
export function parseAmount(input: string): number {
  const n = Number(input.replace(/[₦,\s]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : 0;
}
