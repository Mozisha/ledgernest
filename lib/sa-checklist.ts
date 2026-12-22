/** The Self Assessment document checklist, shown on /self-assessment-checklist/list. General guidance only. */
export const checklist: { heading: string; intro?: string; items: string[] }[] = [
  {
    heading: "About you",
    items: [
      "Your Unique Taxpayer Reference (UTR), from HMRC letters or your online account",
      "Your National Insurance number",
      "Your HMRC online account (Government Gateway) sign-in details, kept to yourself",
      "Any changes this year: new address, marriage or civil partnership, starting or stopping a business",
    ],
  },
  {
    heading: "Employment and pensions",
    intro: "If you were employed or received a pension at any point between 6 April 2025 and 5 April 2026.",
    items: [
      "P60 from each employer (or P45 if you left a job during the year)",
      "P11D or a note of benefits in kind, such as a company car or private medical insurance",
      "Records of work expenses your employer didn't pay back",
      "Pension statements showing income received and tax taken off",
    ],
  },
  {
    heading: "Self-employment",
    items: [
      "Your sales and other business income for the year",
      "Receipts and invoices for business expenses",
      "Business bank statements for the whole tax year",
      "Records of equipment, tools or vehicles bought for the business",
      "Mileage log if you use your own vehicle for work",
      "Use-of-home details if you work from home (rooms used, bills, hours)",
    ],
  },
  {
    heading: "Property income",
    items: [
      "Rent received, and statements from any letting agent",
      "Mortgage interest statements",
      "Repairs, insurance, agent fees, ground rent and service charges",
      "Dates of any lettings that started or ended",
    ],
  },
  {
    heading: "Savings, investments and other income",
    items: [
      "Bank and building society interest statements",
      "Dividend vouchers or share platform tax summaries",
      "Details of any shares, property, crypto or other assets you sold, with what you paid and sold them for",
      "Overseas income, including foreign rent, pensions and interest",
    ],
  },
  {
    heading: "Payments and allowances",
    items: [
      "Personal pension contributions you paid yourself",
      "Gift Aid donations to charity",
      "Child Benefit received, if you or your partner earned over £60,000",
      "Student loan or postgraduate loan plan type",
      "Payments on account already made towards this year's tax",
    ],
  },
];
