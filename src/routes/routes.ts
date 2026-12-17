/**
 * Centralized route definitions.
 *
 * Keep all path strings here so pages, links, and tests share one source of truth.
 * Add new routes as `as const` keys to preserve literal types.
 */
export const routes = {
  home: "/",
  privacy: "/privacy",
  terms: "/terms",
  skills: "/skills",
  contact: "/contact",
  about: "/about",
  explore: "/explore",
  projects: "/projects",
  services: "/services",
  linkPage: "/services/link-page",
  urlShortener: "/services/url-shortener",
  qrCode: "/services/qr-code",
} as const;
