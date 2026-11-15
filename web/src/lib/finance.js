/**
 * Loan maths (PART 14). P = price − down; r = APR/12/100; n = months;
 * M = P·r / (1 − (1+r)^−n), or P/n when r = 0. Values stay unrounded
 * (rounding happens only for display).
 */
export function loan(price, downPct, months, apr) {
  const p = Math.max(0, Number(price) || 0);
  const down = (p * Math.max(0, Number(downPct) || 0)) / 100;
  const principal = Math.max(0, p - down);
  const n = Math.max(1, Math.round(Number(months) || 1));
  const r = (Math.max(0, Number(apr) || 0) / 12) / 100;
  const monthly = r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
  return {
    price: p,
    downPayment: down,
    principal,
    months: n,
    apr: Number(apr) || 0,
    monthly,
    totalInterest: monthly * n - principal,
    totalCost: monthly * n + down
  };
}
