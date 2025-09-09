export function formatToVancouverTime(
  input: string | number | Date | null | undefined,
  opts?: Intl.DateTimeFormatOptions
): string {
  if (input === null || input === undefined || input === '') return '--:--:--';
  let date: Date;
  if (typeof input === 'number') {
    date = new Date(input);
  } else if (typeof input === 'string') {
    // Normalize common UTC timestamp formats. Many logs use "YYYY-MM-DD HH:mm:ss" (no TZ)
    // which the JS Date parser treats as local. The source timestamps are UTC, so
    // convert that pattern to an ISO UTC string by replacing the space with 'T' and appending 'Z'.
    const trimmed = input.trim();

    const bareUtcPattern = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
    if (bareUtcPattern.test(trimmed)) {
      date = new Date(trimmed.replace(' ', 'T') + 'Z');
    } else {
      // Preserve strings that already include timezone info or ISO format.
      date = new Date(trimmed as string);
    }
  } else {
    date = input as Date;
  }
  if (!date || Number.isNaN((date as Date).getTime())) return 'Invalid Time';

  const defaultOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  };

  const options = { ...defaultOptions, ...(opts || {}) };

  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Vancouver', ...options }).format(
      date as Date
    );
  } catch (e) {
    // Fallback to toLocaleTimeString if Intl or timezone isn't supported in the environment
    try {
      return (date as Date).toLocaleTimeString([], options as any);
    } catch (e) {
      return 'Invalid Time';
    }
  }
}

export function parseLogTimestampToMillis(input: string | number | Date | null | undefined): number | null {
  if (input === null || input === undefined || input === '') return null;

  try {
    if (typeof input === 'number') return input;
    if (input instanceof Date) return input.getTime();

    const trimmed = String(input).trim();
    const bareUtcPattern = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
    let d: Date;
    if (bareUtcPattern.test(trimmed)) {
      d = new Date(trimmed.replace(' ', 'T') + 'Z');
    } else {
      d = new Date(trimmed);
    }
    const t = d.getTime();
    return Number.isNaN(t) ? null : t;
  } catch (e) {
    return null;
  }
}
