import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

// Transactional email (new-comment alerts) sent through the firm's own mailbox over SMTP, the same way an
// email app sends. Defaults suit Namecheap Private Email, which hosts info@ledgernest.co.uk, so no DNS changes
// are needed. Needs SMTP_USER and SMTP_PASSWORD; without them, emails are skipped and logged, so nothing breaks.

const user = () => process.env.SMTP_USER || "";
const password = () => process.env.SMTP_PASSWORD || "";

export function emailConfigured() {
  return !!(user() && password());
}

let transport: Transporter | null = null;
function getTransport() {
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 465);
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "mail.privateemail.com",
      port,
      secure: port === 465, // 465: TLS from the start; 587: upgraded with STARTTLS
      auth: { user: user(), pass: password() },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }
  return transport;
}

export async function sendEmail(msg: { to: string[]; subject: string; text: string; html: string; replyTo?: string }) {
  if (!emailConfigured()) {
    console.info("[email] SMTP_USER / SMTP_PASSWORD not set; skipped:", msg.subject);
    return false;
  }
  try {
    await getTransport().sendMail({
      // The sender must be the mailbox itself (or one of its aliases), or the mail server refuses it.
      from: process.env.EMAIL_FROM || `LedgerNest blog <${user()}>`,
      to: msg.to,
      replyTo: msg.replyTo,
      subject: msg.subject,
      text: msg.text,
      html: msg.html,
    });
    return true;
  } catch (err) {
    console.error("[email] send failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
