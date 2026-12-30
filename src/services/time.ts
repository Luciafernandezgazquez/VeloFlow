/** "just now", "1 min ago", "12 min ago", "2 h ago", or a clock time for older data. */
export function timeAgo(date: Date | null, now: number = Date.now()): string {
  if (!date) return "update time unknown";
  const minutes = Math.floor((now - date.getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 6) return `${hours} h ago`;
  return `at ${clock(date)}`;
}

export function clock(date: Date): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

/** Observations older than this get a "may have changed" warning. */
export const STALE_OBSERVATION_MS = 5 * 60_000;

export function isStale(date: Date | null, now: number = Date.now()): boolean {
  return !date || now - date.getTime() > STALE_OBSERVATION_MS;
}

export function greeting(hour: number = new Date().getHours()): string {
  if (hour < 5) return "hello, night owl";
  if (hour < 12) return "good morning";
  if (hour < 18) return "good afternoon";
  return "good evening";
}

// Ride days are counted in Antwerp time, whatever time zone the phone is in.
const ZONE = "Europe/Brussels";
const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const timeFormat = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** Local day in Antwerp as "2026-12-12". */
export function brusselsDay(date: Date): string {
  const parts = Object.fromEntries(dayFormat.formatToParts(date).map(p => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/** Clock time in Antwerp, "08:42". */
export function brusselsClock(date: Date): string {
  return timeFormat.format(date);
}

export type DayKey = { year: number; month: number; day: number };

export function parseDay(key: string): DayKey {
  const [year, month, day] = key.split("-").map(Number);
  return { year, month, day };
}

export function dayKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** 0 = Monday … 6 = Sunday. */
export function weekdayIndex(year: number, month: number, day: number): number {
  return (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

/** "19 min", "1 h 5 min", "3 h". */
export function formatMinutes(minutes: number): string {
  const m = Math.round(minutes);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
}
