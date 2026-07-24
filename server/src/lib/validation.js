// Centralized validation patterns. Keep frontend and backend rules in sync —
// the backend is the source of truth (never trust client-side validation alone).

export const patterns = {
  // Standard, pragmatic email pattern (not full RFC 5322 — that's needlessly
  // strict for real-world addresses). Good enough to catch typos.
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

  // At least 8 chars, at least one letter and one number. Adjust to taste —
  // e.g. add (?=.*[^A-Za-z0-9]) to also require a symbol.
  password: /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/,

  // Human name: letters, spaces, apostrophes, hyphens, periods. 2-60 chars.
  name: /^[A-Za-z\s'.-]{2,60}$/,

  // Coupon codes: uppercase letters/numbers/hyphen/underscore, 3-20 chars.
  couponCode: /^[A-Z0-9_-]{3,20}$/,

  // Slug-safe title check isn't needed since we auto-generate slugs, but we
  // do sanity-check title length elsewhere.
};

export function isValidEmail(v) {
  return typeof v === "string" && patterns.email.test(v.trim()) && v.trim().length <= 254;
}

export function isValidPassword(v) {
  return typeof v === "string" && patterns.password.test(v);
}

export function isValidName(v) {
  return typeof v === "string" && patterns.name.test(v.trim());
}

export function isValidCouponCode(v) {
  return typeof v === "string" && patterns.couponCode.test(v.trim());
}

export function isPositiveNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0;
}

export function isPercentOff(v) {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 100;
}

export function isNonEmptyString(v, { min = 1, max = 5000 } = {}) {
  return typeof v === "string" && v.trim().length >= min && v.trim().length <= max;
}