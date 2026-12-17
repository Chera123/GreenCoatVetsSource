
export function isValidBookingPhone(value: string): boolean {
  if (!value) {
    return false;
  }

  // Allow digits, spaces, +, brackets, dots and hyphens.
  const phone = value.trim();

  if (!/^\+?[0-9\s().-]+$/.test(phone)) {
    return false;
  }

  const digits = phone.replace(/\D/g, "");

  // Accept a valid 10-digit Indian mobile number.
  if (digits.length === 10) {
    return /^[6-9][0-9]{9}$/.test(digits);
  }

  // Accept a valid Indian mobile number with country code 91.
  if (digits.length === 12 && digits.startsWith("91")) {
    return /^[6-9][0-9]{9}$/.test(digits.slice(2));
  }

  return false;
}
