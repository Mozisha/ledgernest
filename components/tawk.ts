/** Small helpers for the Tawk.to JavaScript API (https://developer.tawk.to/jsapi/). Browser only. */

type Callback = (error?: unknown) => void;
export type TawkApi = {
  onLoad?: () => void;
  showWidget?: () => void;
  hideWidget?: () => void;
  setAttributes?: (attributes: Record<string, string>, callback?: Callback) => void;
  addEvent?: (event: string, metadata: Record<string, string>, callback?: Callback) => void;
};

declare global {
  interface Window {
    Tawk_API?: TawkApi;
    Tawk_LoadStart?: Date;
  }
}

let ready = false;
const waiting: (() => void)[] = [];

/** Called by TawkChat once the widget has loaded. */
export function markTawkReady() {
  ready = true;
  while (waiting.length) waiting.shift()?.();
}

/** Runs now if Tawk.to has loaded, otherwise as soon as it does. Never runs if it is blocked (e.g. by an ad blocker). */
export function whenTawkReady(run: () => void) {
  if (ready) run();
  else waiting.push(run);
}

/** Tawk.to limits attribute and event values to 255 characters. */
const clip = (v: string) => (v.length > 255 ? `${v.slice(0, 252)}...` : v);

/**
 * Saves a contact form enquiry in Tawk.to, as the old site did: the visitor's name, email and phone become
 * their contact details in Tawk.to's Contacts, and the enquiry is logged as a "contact-form" event on them.
 */
export function saveEnquiryToTawk(enquiry: { name: string; email: string; phone: string; interest: string; message: string }) {
  whenTawkReady(() => {
    const api = window.Tawk_API;
    const details: Record<string, string> = { name: clip(enquiry.name), email: clip(enquiry.email) };
    if (enquiry.phone) details.phone = clip(enquiry.phone);
    if (enquiry.interest) details["help-with"] = clip(enquiry.interest);
    api?.setAttributes?.(details, (error) => {
      if (error) console.warn("[tawk] Could not save contact details", error);
    });
    api?.addEvent?.(
      "contact-form",
      { "help-with": clip(enquiry.interest), message: clip(enquiry.message), page: clip(window.location.pathname) },
      (error) => {
        if (error) console.warn("[tawk] Could not log the enquiry", error);
      },
    );
  });
}
