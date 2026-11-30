export function formatMoney(amount: number, currency = "AZN"): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `${safeAmount.toFixed(2)} ${currency}`;
}
