"use server";

import { readContactForm, validateContact, type ContactState } from "@/lib/contact";

/**
 * Handles contact form submissions.
 *
 * DELIVERY: set the CONTACT_WEBHOOK_URL environment variable to forward each enquiry as JSON to an inbox or
 * automation, for example Formspree, Make, Zapier or a Slack webhook. Without it, enquiries are only logged on
 * the server, which suits local development.
 */
export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real visitors never fill this hidden field.
  if (String(formData.get("company_website") ?? "") !== "") {
    return { status: "success", name: "", interest: "" };
  }

  const values = readContactForm(formData);
  const errors = validateContact(values);
  if (Object.keys(errors).length > 0) {
    return { status: "error", errors, values };
  }

  const payload = { ...values, submittedAt: new Date().toISOString(), source: "ledgernest-website" };
  const webhook = process.env.CONTACT_WEBHOOK_URL;

  try {
    if (webhook) {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    } else {
      console.info("[contact] New enquiry (CONTACT_WEBHOOK_URL not set):", payload);
    }
  } catch (err) {
    console.error("[contact] Failed to deliver enquiry", err);
    return {
      status: "error",
      errors: {},
      values,
      message: "We couldn't send your message just now. Please try again, or message us on WhatsApp.",
    };
  }

  return { status: "success", name: values.name.split(" ")[0], interest: values.interest };
}
