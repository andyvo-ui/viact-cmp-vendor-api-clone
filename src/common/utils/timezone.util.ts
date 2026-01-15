/**
 * Convert UTC Date to ISO string in specified timezone
 * @param date - UTC Date object or null
 * @param timezone - IANA timezone string (e.g., "Asia/Singapore", "UTC")
 * @returns ISO 8601 string with timezone offset or null
 */
export function tz_convert(date: Date | null, timezone: string): string | null {
  if (!date) {
    return null;
  }
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  const hour = parts.find((p) => p.type === 'hour')?.value;
  const minute = parts.find((p) => p.type === 'minute')?.value;
  const second = parts.find((p) => p.type === 'second')?.value;
  const utcYear = date.getUTCFullYear();
  const utcMonth = String(date.getUTCMonth() + 1).padStart(2, '0');
  const utcDay = String(date.getUTCDate()).padStart(2, '0');
  const utcHour = String(date.getUTCHours()).padStart(2, '0');
  const utcMinute = String(date.getUTCMinutes()).padStart(2, '0');
  const utcSecond = String(date.getUTCSeconds()).padStart(2, '0');
  const utcDateStr = `${utcYear}-${utcMonth}-${utcDay}T${utcHour}:${utcMinute}:${utcSecond}`;
  const tzDateStr = `${year}-${month}-${day}T${hour}:${minute}:${second}`;
  const utcDate = new Date(utcDateStr + 'Z');
  const tzDate = new Date(tzDateStr);
  const offsetMs = tzDate.getTime() - utcDate.getTime();
  const offsetHours = Math.floor(Math.abs(offsetMs) / (1000 * 60 * 60));
  const offsetMinutes = Math.floor((Math.abs(offsetMs) % (1000 * 60 * 60)) / (1000 * 60));
  const sign = offsetMs >= 0 ? '+' : '-';
  const offset = `${sign}${String(offsetHours).padStart(2, '0')}:${String(offsetMinutes).padStart(2, '0')}`;
  return `${year}-${month}-${day}T${hour}:${minute}:${second}${offset}`;
}
