import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasDb, sql } from "./db";

// Who is an admin comes from environment variables: ADMIN_EMAIL / ADMIN_PASSWORD, plus optional extra pairs
// ADMIN_EMAIL_2 / ADMIN_PASSWORD_2 … up to _9. Removing an account's variables signs that account out everywhere.
//
// Passwords: an admin starts with ADMIN_PASSWORD. Once they change or reset it on the site, the new password is
// stored (scrypt-hashed) in the admin_passwords table and the environment password stops working for them.
// Deleting their row in admin_passwords brings the environment password back (a last-resort recovery).
//
// Sessions are signed cookies (SESSION_SECRET), valid for 7 days. Each session records when the password was last
// changed, so changing or resetting a password signs that admin out on every other device.

export const SESSION_COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 7;
const RESET_MINUTES = 30;
const RESETS_PER_15_MIN = 3;
export const MIN_PASSWORD = 10;

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, keylen: number) => Promise<Buffer>;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ characters)");
  return new TextEncoder().encode(s);
}

const digest = (v: string) => createHash("sha256").update(v).digest();
const normal = (email: string) => email.trim().toLowerCase();

type Account = { email: string; password: string };

/** Every configured admin account (email lower-cased). */
function accounts(): Account[] {
  const list: Account[] = [];
  for (let i = 1; i <= 9; i++) {
    const n = i === 1 ? "" : `_${i}`;
    const email = normal(process.env[`ADMIN_EMAIL${n}`] || "");
    const password = process.env[`ADMIN_PASSWORD${n}`] || "";
    if (email && password) list.push({ email, password });
  }
  return list;
}

/** Emails of every configured admin (for notifications). */
export function adminEmails() {
  return accounts().map((a) => a.email);
}

export function isAdminEmail(email: unknown) {
  return typeof email === "string" && accounts().some((a) => a.email === normal(email));
}

/* ------------------------------------------------------------ stored passwords */

let tablesReady: Promise<unknown> | null = null;
/** Creates the password tables on first use, so a site set up before they existed needs no manual step. */
function ensureTables() {
  tablesReady ??= (async () => {
    await sql()`CREATE TABLE IF NOT EXISTS admin_passwords (
      email TEXT PRIMARY KEY, password_hash TEXT NOT NULL, changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    await sql()`CREATE TABLE IF NOT EXISTS password_resets (
      token_hash TEXT PRIMARY KEY, email TEXT NOT NULL, expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  })().catch((err) => {
    tablesReady = null;
    throw err;
  });
  return tablesReady;
}

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

async function matchesHash(password: string, stored: string) {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const actual = await scrypt(password, Buffer.from(salt, "base64url"), expected.length);
  return timingSafeEqual(actual, expected);
}

/** The admin's stored password and when it was set, or null if they still use the environment password. */
async function storedPassword(email: string): Promise<{ hash: string; changedAt: number } | null> {
  if (!hasDb()) return null;
  await ensureTables();
  const rows = (await sql()`SELECT password_hash, changed_at FROM admin_passwords WHERE email = ${email}`) as {
    password_hash: string;
    changed_at: string | Date;
  }[];
  return rows[0] ? { hash: rows[0].password_hash, changedAt: new Date(rows[0].changed_at).getTime() } : null;
}

/** Why a new password isn't acceptable, or null if it's fine. */
export function passwordProblem(password: string, email?: string) {
  if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (password.length > 200) return "That password is too long.";
  if (email && password.trim().toLowerCase() === normal(email)) return "Don't use your email address as your password.";
  return null;
}

/** Saves a new password for an admin. Signs them out everywhere else (their sessions carry the old change time). */
export async function setAdminPassword(email: string, password: string) {
  const e = normal(email);
  if (!isAdminEmail(e)) throw new Error("Not an admin");
  await ensureTables();
  const hash = await hashPassword(password);
  await sql()`
    INSERT INTO admin_passwords (email, password_hash, changed_at) VALUES (${e}, ${hash}, NOW())
    ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, changed_at = NOW()`;
  // Any reset links still waiting are no longer needed.
  await sql()`UPDATE password_resets SET used_at = NOW() WHERE email = ${e} AND used_at IS NULL`;
}

/**
 * Checks an email and password. Admins who have set a password on the site are checked against it; the others
 * against ADMIN_PASSWORD. Throws if the database can't be reached, rather than falling back to an old password.
 */
export async function checkCredentials(email: string, password: string) {
  const e = normal(email);
  const stored = isAdminEmail(e) ? await storedPassword(e) : null;
  if (stored) return matchesHash(password, stored.hash);

  const ed = digest(e);
  const p = digest(password);
  let ok = false;
  for (const a of accounts()) {
    // Compare both fields for every account (no early exit) to keep timing uniform.
    const match = timingSafeEqual(ed, digest(a.email)) && timingSafeEqual(p, digest(a.password));
    ok = ok || match;
  }
  // This admin hasn't set a password on the site yet, so the environment password applies.
  return ok;
}

/* ------------------------------------------------------------- reset links */

/**
 * Makes a one-time reset link token for an admin, or returns null (not an admin, too many recent requests, or no
 * database). Only the token's SHA-256 is stored.
 */
export async function createPasswordReset(email: string): Promise<string | null> {
  const e = normal(email);
  if (!isAdminEmail(e) || !hasDb()) return null;
  await ensureTables();
  const recent = (await sql()`
    SELECT COUNT(*)::int AS n FROM password_resets WHERE email = ${e} AND created_at > NOW() - INTERVAL '15 minutes'`) as {
    n: number;
  }[];
  if ((recent[0]?.n ?? 0) >= RESETS_PER_15_MIN) return null;
  const token = randomBytes(32).toString("base64url");
  const minutes = String(RESET_MINUTES);
  await sql()`
    INSERT INTO password_resets (token_hash, email, expires_at)
    VALUES (${digest(token).toString("hex")}, ${e}, NOW() + (${minutes} || ' minutes')::interval)`;
  // Tidy up old links.
  await sql()`DELETE FROM password_resets WHERE created_at < NOW() - INTERVAL '7 days'`;
  return token;
}

export const resetLinkMinutes = RESET_MINUTES;

/** Whether a reset token is still usable (for showing the form or an "expired" message). */
export async function resetTokenValid(token: string) {
  if (!token || !hasDb()) return false;
  await ensureTables();
  const rows = (await sql()`
    SELECT 1 FROM password_resets
    WHERE token_hash = ${digest(token).toString("hex")} AND used_at IS NULL AND expires_at > NOW()`) as unknown[];
  return rows.length > 0;
}

/** Uses a reset token (once) to set a new password. Returns the admin's email, or null if the link is no good. */
export async function consumePasswordReset(token: string, password: string): Promise<string | null> {
  if (!token || !hasDb()) return null;
  await ensureTables();
  const rows = (await sql()`
    UPDATE password_resets SET used_at = NOW()
    WHERE token_hash = ${digest(token).toString("hex")} AND used_at IS NULL AND expires_at > NOW()
    RETURNING email`) as { email: string }[];
  const email = rows[0]?.email;
  if (!email || !isAdminEmail(email)) return null;
  await setAdminPassword(email, password);
  return email;
}

/* ---------------------------------------------------------------- sessions */

export async function createSession(email: string) {
  const e = normal(email);
  const stored = await storedPassword(e);
  const token = await new SignJWT({ role: "admin", pv: stored?.changedAt ?? 0 })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(e)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

async function verify(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    if (payload.role !== "admin" || !isAdminEmail(payload.sub)) return null;
    // Signed in before the password was last changed? Then this session no longer counts.
    const stored = await storedPassword(payload.sub as string);
    if ((stored?.changedAt ?? 0) !== (Number(payload.pv) || 0)) return null;
    return { email: payload.sub as string };
  } catch {
    return null;
  }
}

export async function getAdmin() {
  return verify((await cookies()).get(SESSION_COOKIE)?.value);
}

/** For admin pages and server actions: sends signed-out visitors to the login page. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** For API routes: the admin, or null. Mutations also need a same-origin request. */
export async function adminFromRequest(request: Request) {
  const admin = await getAdmin();
  if (!admin) return null;
  if (request.method !== "GET" && request.method !== "HEAD") {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== new URL(request.url).host) return null;
  }
  return admin;
}
