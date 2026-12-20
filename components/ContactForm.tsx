"use client";

import { useActionState, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { saveEnquiryToTawk } from "./tawk";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, LoaderCircle, MessageCircle, TriangleAlert } from "lucide-react";
import { submitContact } from "@/app/contact/actions";
import {
  interests,
  readContactForm,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactState,
} from "@/lib/contact";
import { whatsappLink } from "@/lib/site";
import { buttonClass } from "./Button";
import { Bricks } from "./Bricks";

/** The "sent" tick, drawn in bricks (see Bricks). */
const tick = [
  ".......a",
  "......ad",
  "a....ad.",
  "da..ad..",
  ".daad...",
  "..dd....",
];
const tickColours = { a: "bg-accent", d: "bg-accent-deep" };

const initial: ContactState = { status: "idle" };

/** Pre-selects the topic when arriving from a service page (?service=). */
export function ContactFormWithParams() {
  const params = useSearchParams();
  return <ContactForm preselect={params.get("service")} />;
}

export function ContactForm({ preselect }: { preselect?: string | null }) {
  const [state, action, pending] = useActionState(submitContact, initial);
  const [clientErrors, setClientErrors] = useState<ContactErrors>({});
  const [formKey, setFormKey] = useState(0);
  const [dismissed, setDismissed] = useState<ContactState | null>(null);
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;

  const values = state.status === "error" ? state.values : undefined;
  const defaultInterest = values?.interest ?? interests.find((i) => i.key === preselect)?.label ?? "";
  const errors: ContactErrors = { ...(state.status === "error" ? state.errors : {}), ...clientErrors };

  // What was sent, so a successful enquiry can also be saved in Tawk.to.
  const sent = useRef<ReturnType<typeof readContactForm> | null>(null);
  useEffect(() => {
    if (state.status !== "success" || !sent.current) return;
    saveEnquiryToTawk(sent.current);
    sent.current = null;
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const submitted = readContactForm(new FormData(e.currentTarget));
    const found = validateContact(submitted);
    // The hidden honeypot field is filled only by bots; never pass those on.
    sent.current = new FormData(e.currentTarget).get("company_website") ? null : submitted;
    setClientErrors(found);
    const first = Object.keys(found)[0] as ContactField | undefined;
    if (first) {
      e.preventDefault();
      document.getElementById(id(first))?.focus();
    }
  }

  function clearError(field: ContactField) {
    if (!clientErrors[field]) return;
    setClientErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  if (state.status === "success" && state !== dismissed) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-start py-6"
        role="status"
        aria-live="polite"
      >
        <Bricks pattern={tick} palette={tickColours} drop={120} stagger={0.05} delay={0.15} label="Sent" className="[--cell:12px]" />
        <h3 className="display mt-8 text-[1.8rem] text-nest-900">Thank you{state.name ? `, ${state.name}` : ""}.</h3>
        <p className="mt-4 max-w-md text-[1.02rem] leading-relaxed text-muted">
          We&rsquo;ve received your message and will reply within one working day.
        </p>
        <p className="mt-6 text-sm text-muted">Prefer a quicker conversation?</p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappLink(
              `Hello LedgerNest, I've just sent an enquiry through your website${state.interest ? ` about ${state.interest}` : ""}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("accent")}
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> Continue on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setDismissed(state);
              setFormKey((k) => k + 1);
            }}
            className={buttonClass("outline-dark")}
          >
            Send another message
          </button>
        </div>
      </motion.div>
    );
  }

  const label = "mb-2 block text-[0.75rem] font-semibold tracking-[0.14em] text-nest-900 uppercase";
  const fieldProps = (f: ContactField) => ({
    id: id(f),
    name: f,
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": errors[f] ? id(`${f}-error`) : undefined,
    onChange: () => clearError(f),
    className: "field",
  });
  const errorText = (f: ContactField) => (
    <AnimatePresence>
      {errors[f] && (
        <motion.p
          id={id(`${f}-error`)}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-2 text-sm text-red-800"
        >
          {errors[f]}
        </motion.p>
      )}
    </AnimatePresence>
  );

  return (
    <form
      key={`${formKey}-${preselect ?? ""}`}
      action={action}
      onSubmit={onSubmit}
      noValidate
      className="relative grid gap-6 sm:grid-cols-2"
      aria-busy={pending}
    >
      {state.status === "error" && state.message && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-800/20 bg-red-50 p-4 text-sm text-red-900 sm:col-span-2">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor={id("name")} className={label}>
          Name <span className="text-accent-deep">*</span>
        </label>
        <input {...fieldProps("name")} type="text" autoComplete="name" defaultValue={values?.name} placeholder="Your name" />
        {errorText("name")}
      </div>

      <div>
        <label htmlFor={id("email")} className={label}>
          Email <span className="text-accent-deep">*</span>
        </label>
        <input {...fieldProps("email")} type="email" autoComplete="email" inputMode="email" defaultValue={values?.email} placeholder="you@business.co.uk" />
        {errorText("email")}
      </div>

      <div>
        <label htmlFor={id("phone")} className={label}>
          Phone / WhatsApp <span className="font-normal tracking-normal text-muted normal-case">(optional)</span>
        </label>
        <input {...fieldProps("phone")} type="tel" autoComplete="tel" inputMode="tel" defaultValue={values?.phone} placeholder="+44 7000 000000" />
        {errorText("phone")}
      </div>

      <div>
        <label htmlFor={id("interest")} className={label}>
          I&rsquo;d like help with <span className="text-accent-deep">*</span>
        </label>
        <div className="relative">
          <select {...fieldProps("interest")} defaultValue={defaultInterest} className="field appearance-none pr-12">
            <option value="" disabled>
              Choose one
            </option>
            {interests.map((i) => (
              <option key={i.key} value={i.label}>
                {i.label}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-accent-deep" aria-hidden>
            <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
              <path d="M1 1.5 6 6.5l5-5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
        </div>
        {errorText("interest")}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={id("message")} className={label}>
          Tell us about your business <span className="text-accent-deep">*</span>
        </label>
        <textarea
          {...fieldProps("message")}
          rows={5}
          defaultValue={values?.message}
          placeholder="What you do, roughly how many transactions a month, and any deadlines coming up."
          className="field resize-y"
        />
        {errorText("message")}
      </div>

      {/* Honeypot (hidden from people and assistive tech) */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("company_website")}>Leave this field empty</label>
        <input id={id("company_website")} name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-muted">
          Please don&rsquo;t include UTRs, bank details or other sensitive information. We&rsquo;ll ask for what we
          need securely.
        </p>
        <button type="submit" disabled={pending} className={buttonClass("dark", "min-w-[13rem]")}>
          {pending ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> Sending…
            </>
          ) : (
            <>
              Send message <ArrowRight className="h-4 w-4" aria-hidden />
            </>
          )}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {pending ? "Sending your message" : ""}
      </p>
    </form>
  );
}
