/** Calendar date in the organisation's time zone, `offset` days from now, as YYYY-MM-DD. */
export function day(timezone: string, offset = 0, now = new Date()): string {
  const local = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);
  const date = new Date(`${local}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}
