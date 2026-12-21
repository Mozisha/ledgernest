import "server-only";
import { createHash } from "node:crypto";

// Mailchimp Marketing API. Sign-ups use single opt-in: contacts are added to the
// audience as "subscribed" straight away, and no confirmation email is sent.

export type SubscribeOutcome =
  | "subscribed"         // added (or re-added) to the audience as subscribed
  | "already"            // was already subscribed
  | "confirm"            // Mailchimp insists on a confirmation email (contact had unsubscribed themselves)
  | "invalid"            // Mailchimp rejected the address
  | "blocked"            // permanently removed: can't be re-added by API
  | "not-configured"
  | "error";

function config() {
  const key = process.env.MAILCHIMP_API_KEY || "";
  const audience = process.env.MAILCHIMP_AUDIENCE_ID || "";
  const dc = key.split("-")[1];
  if (!key || !audience || !dc) return null;
  return {
    base: `https://${dc}.api.mailchimp.com/3.0/lists/${audience}`,
    auth: `Basic ${Buffer.from(`blog:${key}`).toString("base64")}`,
    tag: process.env.MAILCHIMP_TAG || "",
  };
}

export function mailchimpConfigured() {
  return config() !== null;
}

type Member = { status?: string; title?: string; detail?: string; timestamp_opt?: string; last_changed?: string };

/** A contact created by this request has an opt-in time of a few seconds ago. */
function isNew(m: Member) {
  const t = Date.parse(m.timestamp_opt || m.last_changed || "");
  return Number.isFinite(t) && Date.now() - t < 60_000;
}

/** `name` (optional) is saved as the contact's first name (the audience's FNAME field). */
export async function subscribe(email: string, source: string, name = ""): Promise<SubscribeOutcome> {
  const c = config();
  if (!c) return "not-configured";

  const address = email.trim().toLowerCase();
  const hash = createHash("md5").update(address).digest("hex");
  const url = `${c.base}/members/${hash}`;
  const headers = { Authorization: c.auth, "Content-Type": "application/json" };

  try {
    // Create as subscribed if new; existing contacts are returned with their current status.
    let res = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify({ email_address: address, status_if_new: "subscribed", merge_fields: name ? { FNAME: name } : {} }),
      cache: "no-store",
    });
    const m = (await res.json().catch(() => ({}))) as Member;

    if (!res.ok) {
      const t = `${m.title} ${m.detail}`.toLowerCase();
      if (t.includes("invalid") || t.includes("fake") || t.includes("looks fake")) return "invalid";
      if (t.includes("forgotten") || t.includes("compliance") || t.includes("permanently deleted")) return "blocked";
      console.error("[mailchimp] upsert failed:", res.status, m.title, m.detail);
      return "error";
    }

    // Existing contact who isn't subscribed (pending, unsubscribed, cleaned, archived): subscribe them now.
    if (m.status !== "subscribed") {
      res = await fetch(url, { method: "PATCH", headers, body: JSON.stringify({ status: "subscribed" }), cache: "no-store" });
      const p = (await res.json().catch(() => ({}))) as Member;
      if (!res.ok) {
        const t = `${p.title} ${p.detail}`.toLowerCase();
        // People who unsubscribed themselves can only come back through Mailchimp's own confirmation email.
        if (t.includes("compliance")) {
          const again = await fetch(url, { method: "PATCH", headers, body: JSON.stringify({ status: "pending" }), cache: "no-store" });
          if (again.ok) {
            await tag(url, headers, c.tag, source);
            return "confirm";
          }
          return "blocked";
        }
        console.error("[mailchimp] subscribe failed:", res.status, p.title, p.detail);
        return "error";
      }
      await tag(url, headers, c.tag, source);
      return "subscribed";
    }

    await tag(url, headers, c.tag, source);
    return isNew(m) ? "subscribed" : "already";
  } catch (err) {
    console.error("[mailchimp] request failed:", err);
    return "error";
  }
}

/** Tags the contact so blog sign-ups can be told apart in the audience. Best effort. */
async function tag(memberUrl: string, headers: Record<string, string>, name: string, source: string) {
  if (!name) return;
  const tags = [{ name, status: "active" }];
  if (source) tags.push({ name: `${name}:${source}`.slice(0, 100), status: "active" });
  await fetch(`${memberUrl}/tags`, { method: "POST", headers, body: JSON.stringify({ tags }), cache: "no-store" }).catch(
    () => undefined,
  );
}
