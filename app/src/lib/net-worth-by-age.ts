// Pure helpers for the /net-worth-by-age/ calculator (NetWorthByAgeGraphics).

export type GroupKey = "<35" | "35-44" | "45-54" | "55-64" | "65-74" | "75+";

export function groupForAge(age: number): GroupKey {
  if (age < 35) return "<35";
  if (age < 45) return "35-44";
  if (age < 55) return "45-54";
  if (age < 65) return "55-64";
  if (age < 75) return "65-74";
  return "75+";
}

// grid[k] is the (k + 1)th percentile. Returns the share of households (0-100)
// with less than `value`, interpolated between neighbouring cutoffs.
export function percentileOf(grid: number[], value: number): number {
  if (value <= grid[0]) return value < grid[0] ? 0.5 : 1;
  if (value > grid[grid.length - 1]) return 99.5;
  for (let j = 1; j < grid.length; j++) {
    if (value <= grid[j]) {
      const lo = grid[j - 1];
      const hi = grid[j];
      return j + (hi > lo ? (value - lo) / (hi - lo) : 0);
    }
  }
  return 99.5;
}

// "250k", "$1.2m", "-15,000" -> number; null when it is not a number.
export function parseMoney(text: string): number | null {
  const t = text.trim().toLowerCase().replace(/[$,\s]/g, "");
  const m = /^(-|−)?(\d+(?:\.\d+)?)(k|m|b)?$/.exec(t);
  if (!m) return null;
  const mult = m[3] === "k" ? 1e3 : m[3] === "m" ? 1e6 : m[3] === "b" ? 1e9 : 1;
  const n = Number(m[2]) * mult;
  return m[1] ? -n : n;
}

export function short(n: number) {
  const a = Math.abs(n);
  const s = n < 0 ? "-" : "";
  if (a >= 1e6) return `${s}$${(a / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, "")}M`;
  if (a >= 1e3) return `${s}$${Math.round(a / 1e3)}K`;
  return `${s}$${Math.round(a)}`;
}

