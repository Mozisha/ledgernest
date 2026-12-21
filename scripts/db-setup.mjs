// Creates the blog tables and adds a starter draft post.
// Run with: npm run db:setup   (reads DATABASE_URL from .env.local)

import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}
const sql = neon(url);

const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
for (const statement of schema.split(/;\s*$/m).map((s) => s.trim()).filter(Boolean)) {
  const body = statement.replace(/^--.*$/gm, "").trim();
  if (body) await sql.query(body);
}
console.log("Tables ready.");

const placeholder = `<p>[Opening paragraph]</p><p>[Paragraph]</p><h2>[Section heading]</h2><p>[Paragraph]</p><blockquote><p>[A line worth sharing]</p></blockquote><p>[Closing line]</p>`;

// One starter draft so the admin isn't empty. Edit or delete it from /admin.
const seed = [
  ["welcome-to-the-ledgernest-blog", "Welcome to the LedgerNest blog", "Tax deadlines, rule changes and practical guides for small businesses.", "tax-updates", ["news"]],
];

const { count } = (await sql`SELECT COUNT(*)::int AS count FROM posts`)[0];
if (count > 0 && !process.argv.includes("--force-seed")) {
  console.log(`Posts table already has ${count} posts; skipping the starter post.`);
} else {
  for (const [slug, title, excerpt, topic, tags] of seed) {
    await sql`
      INSERT INTO posts (slug, title, excerpt, content_html, topic, tags, status, meta_description)
      VALUES (${slug}, ${title}, ${excerpt}, ${placeholder}, ${topic}, ${tags}, 'draft', ${excerpt})
      ON CONFLICT (slug) DO NOTHING`;
  }
  console.log("Added a starter post (draft).");
}
