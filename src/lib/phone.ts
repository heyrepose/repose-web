/**
 * Turns the ways people type a UAE mobile ("050 123 4567", "501234567",
 * "00971…") into the international form the API expects. Other numbers are only
 * stripped of spaces and punctuation.
 */
export function toE164(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (/^05\d{8}$/.test(digits)) return `+971${digits.slice(1)}`;
  if (/^5\d{8}$/.test(digits)) return `+971${digits}`;
  if (/^971\d{9}$/.test(digits)) return `+${digits}`;
  return digits;
}

export const isValidPhone = (raw: string) => /^\+\d{8,15}$/.test(toE164(raw));

/** An email is sent as typed; anything else is treated as a phone number. */
export function toIdentifier(raw: string): string {
  const value = raw.trim();
  return value.includes("@") ? value : toE164(value);
}
