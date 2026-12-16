
export function isValidBookingPhone(value: string): boolean {
  if (!value) {
    return false;
  }

  // Keep digits only, allowing spaces, +, brackets, dots and hyphens.
  const phone = value.trim();

  if (!/^[+0-9\s().-]+$/.test(phone)) {
    return false;
  }

  const digits = phone.replace(/\D/g, "");

  // Accept a standard 10-digit Indian number.
  if (digits.length === 10) {
    return true;
  }

  // Also accept an Indian number with the 91 country code.
  if (digits.length === 12 && digits.startsWith("91")) {
    return true;
  }

  return false;
}
