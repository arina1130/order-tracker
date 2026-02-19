export function normalizeRuPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = String(raw).replace(/\D/g, '');

  if (digits.length === 10) {
    return `+7${digits}`;
  }

  if (digits.length === 11) {
    if (digits.startsWith('8') || digits.startsWith('7')) {
      return `+7${digits.slice(1)}`;
    }
  }

  return null;
}
