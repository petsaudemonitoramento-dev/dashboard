// Civil dates in the municipal workspace, independent of server UTC.
export function todayCivil(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  return `${parts.find(p => p.type === "year")?.value}-${parts.find(p => p.type === "month")?.value}-${parts.find(p => p.type === "day")?.value}`;
}
export function parseCivilDate(value: string, allowBrazilian = false): string | null {
  const text = value.trim();
  const br = allowBrazilian ? /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text) : null;
  const iso = br ? `${br[3]}-${br[2]}-${br[1]}` : text;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso < "1900-01-01" || iso > "2200-12-31") return null;
  const date = new Date(iso + "T12:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === iso ? iso : null;
}
export function validRecordedDate(value: string, now = new Date(), allowBrazilian = false): boolean {
  const date = parseCivilDate(value, allowBrazilian);
  return date !== null && date <= todayCivil(now);
}

// A stale due date requests manual review, never implies discharge or absence of care.
export function historicalDppNeedsReview(value: string | null, now = new Date()): boolean {
  const date = value ? parseCivilDate(value) : null;
  if (!date) return false;
  const today = todayCivil(now);
  const threshold = `${Number(today.slice(0, 4)) - 2}${today.slice(4)}`;
  return date < threshold;
}
