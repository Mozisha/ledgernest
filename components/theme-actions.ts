"use server";

import { writeFile } from "node:fs/promises";
import path from "node:path";
import { isValidTheme, type SiteTheme } from "@/lib/theme";

function themeFileSource(theme: SiteTheme) {
  return `import type { SiteTheme } from "./theme";

// The site's colours and title font: preset ids from lib/theme.ts, or custom colours like "#1a2b3c".
// The theme picker (shown only in \`npm run dev\`) rewrites this file when you press "Save as site theme".
export const siteTheme: SiteTheme = { brand: ${JSON.stringify(theme.brand.toLowerCase())}, accent: ${JSON.stringify(theme.accent.toLowerCase())}, font: ${JSON.stringify(theme.font ?? "jakarta")} };
`;
}

/** Saves the chosen theme into lib/site-theme.ts. Works only in development; the live site refuses it. */
export async function saveSiteTheme(theme: SiteTheme): Promise<{ ok: boolean; message: string }> {
  if (process.env.NODE_ENV !== "development") return { ok: false, message: "Themes can only be saved in development." };
  if (!isValidTheme(theme)) return { ok: false, message: "That isn't a valid theme." };

  await writeFile(path.join(process.cwd(), "lib", "site-theme.ts"), themeFileSource(theme));
  return { ok: true, message: "Saved. This is now the site's theme." };
}
