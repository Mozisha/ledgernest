import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | null = null;

export function dbUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

export function hasDb() {
  return !!dbUrl();
}

/** Neon serverless SQL client (Vercel's Postgres). */
export function sql() {
  if (!client) {
    const url = dbUrl();
    if (!url) throw new Error("DATABASE_URL is not set");
    client = neon(url);
  }
  return client;
}
