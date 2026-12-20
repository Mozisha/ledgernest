import { themeVariables } from "@/lib/theme";
import { siteTheme } from "@/lib/site-theme";

export const contentType = "image/svg+xml";

/** The browser-tab icon: the LedgerNest bird and ledger in the accent colour, on the main theme colour. */
export default function Icon() {
  const colours = themeVariables(siteTheme);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="11" fill="#151517"/><path d="M31 12C33.5 12 35.5 13.7 36.2 15.8L40 16.8L36.5 19C35.8 23.5 31.5 27.5 24 28.5L14 29.5L11 31.5L15.5 26C16.5 20.5 21.5 12 31 12Z" fill="#e6d2a3"/><circle cx="32.5" cy="15.8" r="1.1" fill="#151517"/><path d="M16 32.5H33C34.4 32.5 35.5 33.6 35.5 35C35.5 36.4 34.4 37.5 33 37.5H18C16.6 37.5 15.5 38.6 15.5 40C15.5 41.4 16.6 42.5 18 42.5H34" stroke="#e6d2a3" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>`.replaceAll("#151517", colours["--color-nest-900"]).replaceAll("#e6d2a3", colours["--color-accent-light"]);
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
