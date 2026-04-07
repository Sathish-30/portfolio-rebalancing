export function fmt(n, compact = false) {
  if (compact && Math.abs(n) >= 1e5) {
    return new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  }
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export function pct(n) {
  return `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
}
