
export function isValidBookingPhone(value: string): boolean {
  const phone = value.trim();

  // Allow digits, spaces, brackets, dots, hyphens and
  // one optional + at the beginning.
  if (!/^\+?[0-9\s().-]+$/.test(phone)) {
    return false;
  }

  const digits = phone.replace(/\D/g, "");

  // International phone numbers contain 8 to 15 digits.
  return digits.length >= 8 && digits.length <= 15;
}
