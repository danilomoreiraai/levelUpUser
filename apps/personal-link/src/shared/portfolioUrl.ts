/** Accept same-origin paths and HTTPS. Only navigation links may use email or phone. */
export function isPortfolioUrl(value: string, allowContact = false): boolean {
  if (value.length > 2_048 || /[\s\\\p{Cc}\p{Cs}]|%0[ad]/iu.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  if (
    allowContact &&
    (/^mailto:[^@?]+@[^@?]+$/i.test(value) || /^tel:\+?\d[\d().-]*$/i.test(value))
  ) {
    return true;
  }
  if (!/^https:\/\/[^/]/i.test(value)) return false;
  try {
    const parsed = new URL(value);
    return !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}
