/** Validation shared by the contact form (client) and its server action. */
import { services } from "./services";

export type ContactField = "name" | "email" | "phone" | "interest" | "message";
export type ContactErrors = Partial<Record<ContactField, string>>;
export type ContactValues = Record<ContactField, string>;

export type ContactState =
  | { status: "idle" }
  | { status: "error"; errors: ContactErrors; values: ContactValues; message?: string }
  | { status: "success"; name: string; interest: string };

export const GENERAL_ENQUIRY = "General enquiry";

/** What a visitor can ask about, with the URL key that pre-selects each one (?service=). */
export const interests = [
  ...services.map((s) => ({ key: s.slug, label: s.title })),
  { key: "general", label: GENERAL_ENQUIRY },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s()-]{7,20}$/;

export function readContactForm(formData: FormData): ContactValues {
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  return {
    name: get("name"),
    email: get("email"),
    phone: get("phone"),
    interest: get("interest"),
    message: get("message"),
  };
}

export function validateContact(v: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (v.name.length < 2) errors.name = "Please enter your name.";
  else if (v.name.length > 120) errors.name = "Please shorten your name.";

  if (!v.email) errors.email = "Please enter your email address.";
  else if (!EMAIL.test(v.email)) errors.email = "Please enter a valid email address.";

  // Optional, but must look like a number if given.
  if (v.phone && (!PHONE.test(v.phone) || v.phone.replace(/\D/g, "").length < 7))
    errors.phone = "Please enter a valid phone number, including the country code.";

  if (!interests.some((i) => i.label === v.interest)) errors.interest = "Please choose what you'd like help with.";

  if (v.message.length < 10) errors.message = "Please tell us a little more (at least 10 characters).";
  else if (v.message.length > 3000) errors.message = "Please keep your message under 3,000 characters.";

  return errors;
}
