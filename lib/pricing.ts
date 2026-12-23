/** The monthly plans and one-off filing price, shown on the Pricing page. Edit here to change prices. */

export type Plan = {
  name: string;
  price: number;
  onboarding: number;
  fit: string;
  features: string[];
  fairUse: string;
  featured?: boolean;
};

export const plans: Plan[] = [
  {
    name: "Essential",
    price: 150,
    onboarding: 50,
    fit: "For sole traders and new businesses keeping things simple.",
    features: [
      "Up to about 50 transactions and 1 bank account",
      "Monthly bookkeeping and reconciliation in Xero",
      "Monthly profit and loss summary",
      "Email support",
      "Tax filing as a discounted add-on",
    ],
    fairUse: "Fair use: about 50 transactions a month on 1 bank account. Anything beyond that is quoted before we do it.",
  },
  {
    name: "Growth",
    price: 325,
    onboarding: 50,
    fit: "For growing businesses that are VAT registered.",
    features: [
      "Up to about 150 transactions and 2 bank accounts",
      "Everything in Essential",
      "VAT returns",
      "Annual tax filing and year-end accounts included",
      "Quarterly review call",
      "Payroll add-on at a discount",
    ],
    fairUse: "Fair use: about 150 transactions a month across 2 bank accounts. Anything beyond that is quoted before we do it.",
    featured: true,
  },
  {
    name: "Premium",
    price: 595,
    onboarding: 100,
    fit: "For established businesses that want a finance partner on hand.",
    features: [
      "300+ transactions and multiple accounts",
      "Everything in Growth",
      "Monthly management accounts and cash-flow forecast",
      "Monthly advisory call and priority WhatsApp",
      "Year-end tax planning",
      "Payroll for up to 5 staff and Companies House filings",
    ],
    fairUse: "Fair use: volumes and staff numbers well above these are quoted before we do the extra work.",
  },
];

export const oneOffFiling = {
  price: 250,
  text: "One return, either a Self Assessment or a CT600, prepared and filed on books that are already in order.",
  note: "Messy or incomplete records are quoted separately.",
};

export const annualOffer = {
  /** Share of the plan price saved by paying for the year upfront. */
  discount: 0.1,
  text: "Pay for the year upfront and save 10% on your plan. We also waive the onboarding fee.",
};

/** A plan's price for a year paid upfront, and how much that saves on paying monthly (onboarding fee not included). */
export function annualPrice(p: Plan) {
  const full = p.price * 12;
  const year = Math.round(full * (1 - annualOffer.discount));
  return { year, saving: full - year };
}

export const gbp = (n: number) => `£${n.toLocaleString("en-GB")}`;
