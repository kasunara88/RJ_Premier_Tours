/**
 * The site's absolute address, for links in WhatsApp messages and share cards.
 * Set AUTH_URL to your https domain in production (e.g. https://rjglobaltravels.com).
 */
export const SITE_URL = (process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const siteLink = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
