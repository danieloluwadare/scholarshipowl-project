/**
 * Pure date helpers. Inputs and outputs are ISO date strings (YYYY-MM-DD)
 * to avoid timezone drift between client and server.
 */

export function subtractDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

export function compareIsoDate(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
