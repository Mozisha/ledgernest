import { subscribe } from "@/lib/server/mailchimp";

// POST /api/subscribe { email, name?, source?, website? } → adds the reader to the
// Mailchimp audience as subscribed (single opt-in), with their first name if given.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Light, per-instance throttle against form spam (serverless instances each keep their own).
const recent = new Map<string, number[]>();
function throttled(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > 5;
}

const MESSAGES = {
  subscribed: [200, "You're subscribed. Thank you for reading!"],
  confirm: [200, "Welcome back. Check your inbox and click the link to confirm your subscription."],
  already: [200, "You're already subscribed. Thank you for reading."],
  invalid: [400, "That email address doesn't look right. Please check it."],
  blocked: [409, "This address can't be re-added automatically. Please email us and we'll add you."],
  "not-configured": [503, "Sign-up opens soon. Please check back."],
  error: [502, "Something went wrong on our side. Please try again in a minute."],
} as const;

export async function POST(request: Request) {
  // Every attempt counts, valid or not.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (throttled(ip)) {
    return Response.json({ message: "Too many attempts. Please try again in a few minutes." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as
    | { email?: unknown; name?: unknown; source?: unknown; website?: unknown }
    | null;

  // Honeypot: real people never fill the hidden "website" field.
  if (body?.website) return Response.json({ message: MESSAGES.subscribed[1] });

  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 254) : "";
  if (!EMAIL.test(email)) {
    return Response.json({ message: "Please enter a valid email address." }, { status: 400 });
  }

  const source = typeof body?.source === "string" ? body.source.replace(/[^a-z0-9/_-]/gi, "").slice(0, 60) : "";
  // First name: optional, plain text, short.
  const name =
    typeof body?.name === "string"
      ? body.name.replace(/[\u0000-\u001F\u007F<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 60)
      : "";
  const outcome = await subscribe(email, source, name);
  const [status, message] = MESSAGES[outcome];
  return Response.json({ outcome, message }, { status });
}
