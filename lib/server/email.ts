import "server-only";

// Minimal transactional email through Resend's HTTP API (https://resend.com).
// Needs RESEND_API_KEY; the "from" address must be on a domain verified in Resend.
// Without a key, emails are skipped and logged, so nothing else breaks.

export function emailConfigured() {
  return !!process.env.RESEND_API_KEY;
}

export async function sendEmail(msg: { to: string[]; subject: string; text: string; html: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info("[email] RESEND_API_KEY not set; skipped:", msg.subject);
    return false;
  }
  const from = process.env.EMAIL_FROM || "LedgerNest blog <onboarding@resend.dev>";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: msg.to, subject: msg.subject, text: msg.text, html: msg.html, reply_to: msg.replyTo }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[email] send failed:", res.status, (await res.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email] send failed:", err);
    return false;
  }
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
