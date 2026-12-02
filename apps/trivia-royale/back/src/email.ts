const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Trim and lower-case an email, or return null when it is not usable. */
export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized.length > 254) {
    return null;
  }

  return EMAIL_PATTERN.test(normalized) ? normalized : null;
}
