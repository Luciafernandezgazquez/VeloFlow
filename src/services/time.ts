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
