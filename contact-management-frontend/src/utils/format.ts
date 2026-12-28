export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(date);
}

/** Formats a date-only value (YYYY-MM-DD) without any time zone shift. */
export function formatCalendarDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) {
    return value; // not a plain date, show it as it is
  }
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function firstCodePoint(value: string): string {
  // The string iterator yields whole Unicode characters, so 𠮷 is not split in half.
  const [first] = value;
  return first ?? '';
}

export function initials(firstName: string, lastName: string): string {
  return `${firstCodePoint(firstName)}${firstCodePoint(lastName)}`.toUpperCase();
}