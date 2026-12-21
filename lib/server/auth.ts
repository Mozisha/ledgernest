import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Admin accounts come from environment variables: ADMIN_EMAIL / ADMIN_PASSWORD, plus
// optional extra pairs ADMIN_EMAIL_2 / ADMIN_PASSWORD_2 … up to _9.
// Sessions are signed cookies (SESSION_SECRET), valid for 7 days. Removing an account's
// variables signs that account out everywhere.

export const SESSION_COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ characters)");
  return new TextEncoder().encode(s);
}

const digest = (v: string) => createHash("sha256").update(v).digest();

type Account = { email: string; password: string };

/** Every configured admin account (email lower-cased). */
function accounts(): Account[] {
  const list: Account[] = [];
  for (let i = 1; i <= 9; i++) {
    const n = i === 1 ? "" : `_${i}`;
    const email = (process.env[`ADMIN_EMAIL${n}`] || "").trim().toLowerCase();
    const password = process.env[`ADMIN_PASSWORD${n}`] || "";
    if (email && password) list.push({ email, password });
  }
  return list;
}

/** Emails of every configured admin (for notifications). */
export function adminEmails() {
  return accounts().map((a) => a.email);
}

function isAdminEmail(email: unknown) {
  return typeof email === "string" && accounts().some((a) => a.email === email);
}

/** Constant-time check of the submitted email and password against every account. */
export function checkCredentials(email: string, password: string) {
  const e = digest(email.trim().toLowerCase());
  const p = digest(password);
  let ok = false;
  for (const a of accounts()) {
    // Compare both fields for every account (no early exit) to keep timing uniform.
    const match = timingSafeEqual(e, digest(a.email)) && timingSafeEqual(p, digest(a.password));
    ok = ok || match;
  }
  return ok;
}

export async function createSession(email: string) {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email.trim().toLowerCase())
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
