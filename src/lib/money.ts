export type Currency = "INR" | "NPR";

/** Indian and Nepali grouping: 12,34,567 → "₹12,34,567" or "रु 12,34,567". */
export function money(n: number, currency: Currency): string {
  return (currency === "INR" ? "₹" : "रु ") + Math.round(n).toLocaleString("en-IN");
}
