export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(date);
}

function firstCodePoint(value: string): string {
  // The string iterator yields whole Unicode characters, so 𠮷 is not split in half.
  const [first] = value;
  return first ?? '';
}

export function initials(firstName: string, lastName: string): string {
  return `${firstCodePoint(firstName)}${firstCodePoint(lastName)}`.toUpperCase();
}