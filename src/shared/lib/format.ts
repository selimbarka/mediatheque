const DAY_IN_MS = 24 * 60 * 60 * 1000;

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const relativeFormatter = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

export function daysUntil(isoDate: string, today: Date = new Date()): number {
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((Date.parse(isoDate) - todayUtc) / DAY_IN_MS);
}

export function formatDueIn(isoDate: string, today: Date = new Date()): string {
  return relativeFormatter.format(daysUntil(isoDate, today), "day");
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
