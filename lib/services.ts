/**
 * The four services: the single source for the navbar, service cards and each /services/[slug] page.
 *
 * Thresholds and deadlines reflect UK and Irish rules as of 2026. Review them whenever HMRC or Revenue change the rules.
 */

export type IconName =
  | "book"
  | "calculator"
  | "receipt"
  | "chart"
  | "check"
  | "refresh"
  | "camera"
  | "document"
  | "switch"
  | "archive"
  | "globe"
  | "shield"
  | "trending"
  | "cash"
  | "calendar"
  | "users"
  | "user"
  | "building"
  | "cart"
  | "sparkles"
  | "briefcase"
  | "presentation";

export type Service = {
  slug: string;
  icon: IconName;
  title: string;
  short: string;
  summary: string;
  tag: string;
  bullets: string[];
  heroTitle: string;
  intro: string;
  stats: [string, string][];
  includedHeading: string;
  included: { icon: IconName; title: string; text: string }[];
  compare: { heading: string; before: string[]; after: string[] };
  process: { title: string; text: string; time: string }[];
  audience: { icon: IconName; title: string; text: string }[];
  facts: { title: string; items: [string, string][] };
  faqs: { question: string; answer: string }[];
  pricing: { from: string; text: string };
  images: { hero: string; before: string; after: string; heroAlt: string; beforeAlt: string; afterAlt: string };
};

const img = (slug: string) => ({
  hero: `/images/${slug}-hero.jpg`,
  before: `/images/${slug}-before.jpg`,
  after: `/images/${slug}-after.jpg`,
});

export const services: Service[] = [
  {
    slug: "bookkeeping",
    icon: "book",
    title: "Bookkeeping & Accounts",
    short: "Cloud ledgers, reconciliations & receipt capture",
    summary: "Flexible monthly bookkeeping, digital receipt capture and cloud account reconciliations.",
    tag: "Core foundation",
    bullets: ["Digital data entry & capture", "Cloud ledger reconciliations", "Monthly P&L reporting"],
    heroTitle: "Books that are always up to date, and always tax-ready.",
    intro:
      "We take over the day-to-day: bank feeds, receipts, invoices and reconciliations in Xero, QuickBooks, Sage or FreeAgent. You get clean, audit-ready numbers every month without touching a spreadsheet.",
    stats: [
      ["Weekly", "or monthly reconciliations"],
      ["100%", "cloud & paperless"],
      ["< 24h", "response to your queries"],
    ],
    includedHeading: "Everything your books need, handled",
    included: [
      { icon: "refresh", title: "Bank feed reconciliation", text: "Every transaction matched against invoices, bills and receipts on a weekly or monthly cycle, so your bank balance and your ledger always agree." },
      { icon: "camera", title: "Digital receipt capture", text: "Snap a photo or forward an email. We extract, categorise and attach receipts using Dext." },
      { icon: "document", title: "Sales & purchase ledgers", text: "Invoices raised, bills logged and aged debtors tracked, so you know who owes you." },
      { icon: "switch", title: "Setup & migration", text: "A chart of accounts designed around your business, plus a clean move from spreadsheets or another package." },
      { icon: "archive", title: "Catch-up bookkeeping", text: "Months (or years) behind? We rebuild historical records and get filings back on schedule." },
    ],
    compare: {
      heading: "From shoebox to clean ledger",
      before: ["Receipts scattered across drawers, inboxes and phone galleries", "Weekends lost to spreadsheet catch-up", "No idea of real profit until year-end", "Panic when your accountant asks for records"],
      after: ["Receipts captured and matched within days", "Reconciled books every week or month", "A live view of income, costs and profit", "Year-end ready, every month of the year"],
    },
    process: [
      { title: "Discovery call", text: "We map your accounts, software and transaction volume.", time: "15 min" },
      { title: "Setup & migration", text: "Bank feeds, Dext and your chart of accounts connected.", time: "Week 1" },
      { title: "Catch-up if needed", text: "Historical transactions cleaned up and reconciled.", time: "Weeks 1–3" },
      { title: "Ongoing bookkeeping", text: "Regular reconciliations with a monthly summary in your inbox.", time: "Monthly" },
    ],
    audience: [
      { icon: "user", title: "Sole traders & freelancers", text: "Tidy records that make Self Assessment painless." },
      { icon: "building", title: "Limited companies", text: "Books ready for CT600, CT1 and annual accounts." },
      { icon: "cart", title: "E-commerce sellers", text: "High-volume payouts, fees and refunds reconciled properly." },
      { icon: "sparkles", title: "Startups", text: "A setup that scales from day one, with no messy rebuild later." },
    ],
    facts: {
      title: "Good to know",
      items: [
        ["Record keeping: UK sole traders", "5 years after the 31 Jan filing deadline"],
        ["Record keeping: UK companies", "6 years from the end of the financial year"],
        ["Record keeping: Ireland", "6 years"],
        ["Software we support", "Xero, QuickBooks, Sage, FreeAgent, Dext"],
      ],
    },
    faqs: [
      { question: "Do I need to change my accounting software?", answer: "Not usually. We work in Xero, QuickBooks, Sage and FreeAgent. If you are on spreadsheets or desktop software, we will recommend the best cloud option and migrate you." },
      { question: "How do I send you receipts?", answer: "Snap a photo in the Dext app or forward email receipts to your unique Dext address. We handle extraction, categorisation and matching." },
      { question: "How often will my books be updated?", answer: "Weekly on the Growth plan, monthly on Starter. Either way you receive a short summary of your position each month." },
    ],
    pricing: { from: "Fixed monthly fee", text: "Priced on your monthly transaction volume and agreed as one fixed fee after a free 15-minute call. Weekly bookkeeping and receipt capture can be added as you grow." },
    images: { ...img("bookkeeping"), heroAlt: "Hands sorting receipts and invoices next to a calculator", beforeAlt: "Person overwhelmed and covered in sticky notes", afterAlt: "Smiling shop owner using a tablet till" },
  },
  {
    slug: "tax-filing",
    icon: "calculator",
    title: "Tax Preparation & Filing",
    short: "Self Assessment, Corporation Tax & ROS filings",
    summary: "UK HMRC and Irish Revenue tax computations, reliefs and timely filings.",
    tag: "UK & Ireland",
    bullets: ["Tax computation & reliefs", "Cross-border UK/IE advisory", "HMRC & Revenue filings"],
    heroTitle: "Every return filed on time, every relief claimed.",
    intro:
      "From Self Assessment and CT600 in the UK to Form 11 and CT1 through ROS in Ireland, we prepare, review and file your returns, and plan ahead so the tax bill is never a surprise.",
    stats: [
      ["2", "tax authorities, one team"],
      ["60 days", "advance deadline alerts"],
      ["Plain", "English explanations"],
    ],
    includedHeading: "Returns prepared, reviewed and filed",
    included: [
      { icon: "document", title: "UK Self Assessment (SA100)", text: "Income, allowable expenses and reliefs calculated accurately, with payments on account planned well in advance." },
      { icon: "building", title: "Corporation Tax (CT600)", text: "Computations, capital allowances and CT600 filed alongside your annual accounts." },
      { icon: "globe", title: "Irish Form 11 & CT1", text: "Income tax and corporation tax returns prepared and submitted through ROS." },
      { icon: "switch", title: "Cross-border advisory", text: "Residency, double taxation relief and profit extraction across the UK and Ireland." },
      { icon: "trending", title: "Tax efficiency planning", text: "Salary vs dividends, pensions and expenses reviewed before year-end, not after." },
    ],
    compare: {
      heading: "Tax season without the dread",
      before: ["Scrambling for figures in January", "Unsure which expenses you can claim", "Surprise bills and late-filing penalties", "Separate advisors for UK and Irish affairs"],
      after: ["Figures prepared months ahead of the deadline", "Every allowable expense and relief claimed", "Tax bills forecast and planned for", "One team covering HMRC and Revenue"],
    },
    process: [
      { title: "Discovery call", text: "We confirm which returns you need and your key dates.", time: "15 min" },
      { title: "Records review", text: "Books, P60s, interest and other income gathered in one place.", time: "Week 1" },
      { title: "Computation & planning", text: "Tax calculated, reliefs applied and options explained.", time: "Weeks 2–3" },
      { title: "Approve & file", text: "You sign off; we file and confirm your payment dates.", time: "Before deadline" },
    ],
    audience: [
      { icon: "user", title: "Self-employed individuals", text: "Self Assessment and payments on account handled." },
      { icon: "building", title: "Company directors", text: "Corporation Tax plus your personal return, joined up." },
      { icon: "globe", title: "Cross-border founders", text: "Living or trading across the UK and Ireland." },
      { icon: "users", title: "Landlords & side incomes", text: "Rental and secondary income declared correctly." },
    ],
    facts: {
      title: "Key filing deadlines",
      items: [
        ["UK Self Assessment (online)", "31 January after the tax year ends"],
        ["UK Corporation Tax payment", "9 months and 1 day after year end"],
        ["UK CT600 return", "12 months after year end"],
        ["Irish Form 11", "31 October (later date for ROS pay & file)"],
        ["Irish CT1", "23rd of the 9th month after year end"],
      ],
    },
    faqs: [
      { question: "Can you file returns for both the UK and Ireland?", answer: "Yes. We are set up as agents with HMRC and file Irish returns through ROS, so cross-border founders deal with one team." },
      { question: "I have missed a deadline. Can you help?", answer: "Yes. We will file as quickly as possible, help you appeal penalties where there is a reasonable excuse, and set up reminders so it does not happen again." },
      { question: "When should I get in touch about my return?", answer: "As early as possible after your year end. Filing early does not mean paying early, but it gives you months to plan for the bill." },
    ],
    pricing: { from: "Fixed monthly fee", text: "Self Assessment, Corporation Tax and annual accounts can all be part of your fixed monthly fee, agreed after a free 15-minute call. One-off returns are quoted separately." },
    images: { ...img("tax-filing"), heroAlt: "Person using a calculator while reviewing tax paperwork", beforeAlt: "Stressed person with head in hands surrounded by boxes", afterAlt: "Two colleagues sharing a high five at their desk" },
  },
  {
    slug: "vat-compliance",
    icon: "receipt",
    title: "VAT Registration & Compliance",
    short: "Registration, MTD returns & VAT reviews",
    summary: "UK and Ireland VAT registration, quarterly MTD returns and compliance advice.",
    tag: "MTD ready",
    bullets: ["UK & Ireland VAT registration", "Quarterly MTD VAT returns", "VAT compliance advisory"],
    heroTitle: "VAT done right, every single period.",
    intro:
      "Whether you are approaching the threshold or already filing, we handle registration, scheme selection and Making Tax Digital submissions in the UK, and bi-monthly VAT3 returns in Ireland.",
    stats: [
      ["MTD", "compatible submissions"],
      ["100%", "reconciled before filing"],
      ["UK + IE", "VAT under one roof"],
    ],
    includedHeading: "End-to-end VAT management",
    included: [
      { icon: "shield", title: "Registration & scheme selection", text: "We register you with HMRC or Revenue and compare Standard, Flat Rate and Cash Accounting schemes to find the best fit for your cash flow." },
      { icon: "calendar", title: "MTD VAT returns", text: "Quarterly UK returns submitted digitally through MTD-compatible software." },
      { icon: "globe", title: "Irish VAT3 & RTD", text: "Bi-monthly VAT3 returns and the annual Return of Trading Details via ROS." },
      { icon: "cart", title: "E-commerce & cross-border", text: "OSS, import VAT and place-of-supply rules for selling into the EU." },
      { icon: "check", title: "VAT health checks", text: "A review of past returns to catch errors and missed reclaims early." },
    ],
    compare: {
      heading: "Stop guessing at VAT",
      before: ["Unsure when you need to register", "Returns copied by hand from spreadsheets", "Input VAT on purchases left unclaimed", "Worry about inspections and penalties"],
      after: ["Registration timed and handled for you", "Returns filed digitally, on schedule", "Every eligible reclaim captured", "A clean, reconciled audit trail"],
    },
    process: [
      { title: "Discovery call", text: "We check your turnover, sales mix and where you trade.", time: "15 min" },
      { title: "Register or take over", text: "New registration, or agent access to your existing account.", time: "Week 1" },
      { title: "Reconcile & prepare", text: "VAT on sales and purchases reconciled against your books.", time: "Each period" },
      { title: "Submit & confirm", text: "You approve; we submit and remind you of the payment date.", time: "By deadline" },
    ],
    audience: [
      { icon: "cart", title: "Online sellers", text: "Marketplace and multi-country sales handled correctly." },
      { icon: "building", title: "Growing companies", text: "Approaching the threshold or already registered." },
      { icon: "briefcase", title: "Consultants & agencies", text: "Flat Rate vs Standard scheme reviewed for you." },
      { icon: "globe", title: "UK–Ireland traders", text: "Cross-border supplies and dual registration." },
    ],
    facts: {
      title: "Thresholds & deadlines",
      items: [
        ["UK registration threshold", "£90,000 taxable turnover (rolling 12 months)"],
        ["UK MTD return & payment", "1 month and 7 days after period end"],
        ["Ireland threshold: services", "€42,500"],
        ["Ireland threshold: goods", "€85,000"],
        ["Irish VAT3 (ROS)", "23rd of the month after each 2-month period"],
      ],
    },
    faqs: [
      { question: "Should I register for VAT voluntarily?", answer: "Sometimes it pays off, especially if your customers are VAT-registered businesses or you have large start-up costs. We will model it for you before you decide." },
      { question: "Which VAT scheme is right for me?", answer: "It depends on your margins, costs and cash flow. We compare Standard, Flat Rate and Cash Accounting using your actual numbers." },
      { question: "Can you fix errors on past returns?", answer: "Yes. Smaller errors can usually be corrected on your next return; larger ones need a separate disclosure, which we prepare and submit for you." },
    ],
    pricing: { from: "From £40 / month add-on", text: "Quarterly VAT returns are included in Growth, or can be added to any package. Registration and health checks are quoted as one-off projects." },
    images: { ...img("vat-compliance"), heroAlt: "Customer paying by card at a small shop counter", beforeAlt: "Messy pile of banknotes in different currencies", afterAlt: "Smiling retailer standing beside a tablet till" },
  },
  {
    slug: "financial-reporting",
    icon: "chart",
    title: "Financial Reporting & Analysis",
    short: "Management accounts, cash flow & KPIs",
    summary: "Monthly management reports, cash flow tracking and insights to help you scale.",
    tag: "Growth insights",
    bullets: ["Cash flow & margin analysis", "Management accounts packs", "Growth & budgeting support"],
    heroTitle: "Numbers that help you make better decisions.",
    intro:
      "Monthly management accounts, cash flow forecasts and KPI dashboards that show what is working, what is not, and how much you can afford to invest in growth.",
    stats: [
      ["Monthly", "management packs"],
      ["13-week", "cash flow forecast"],
      ["1:1", "review call each quarter"],
    ],
    includedHeading: "Reporting built around your decisions",
    included: [
      { icon: "presentation", title: "Monthly management accounts", text: "Profit & Loss, Balance Sheet and plain-English commentary every month, with a short call to walk through what changed and why." },
      { icon: "cash", title: "13-week cash flow forecast", text: "Spot pinch points early and plan payroll, VAT and supplier payments." },
      { icon: "chart", title: "KPI dashboards", text: "Gross margin, debtor days and the metrics that matter in your sector." },
      { icon: "trending", title: "Budgets & scenarios", text: "Model a new hire, a price rise or a second location before committing." },
      { icon: "document", title: "Lender & investor packs", text: "Investor, grant or lender-ready statements to a professional standard." },
    ],
    compare: {
      heading: "From gut feel to clear numbers",
      before: ["Checking the bank balance to judge profit", "Not knowing which products earn the most", "Cash crunches that come out of nowhere", "Big decisions made on instinct"],
      after: ["Monthly profit figures you can trust", "Margins tracked by product or client", "Cash forecast 13 weeks ahead", "Confident hiring and pricing decisions"],
    },
    process: [
      { title: "Discovery call", text: "We learn your goals and the decisions ahead of you.", time: "15 min" },
      { title: "KPI workshop", text: "We agree the handful of numbers that drive your business.", time: "Week 1" },
      { title: "Build your pack", text: "Templates, dashboards and forecast built in your software.", time: "Weeks 2–3" },
      { title: "Monthly review", text: "Your pack lands by the 10th working day, then a review call.", time: "Monthly" },
    ],
    audience: [
      { icon: "sparkles", title: "Founders scaling up", text: "Know what you can afford before you grow." },
      { icon: "building", title: "Directors & boards", text: "Consistent monthly reporting for decision-making." },
      { icon: "users", title: "Teams about to hire", text: "Test the impact of new salaries on cash." },
      { icon: "cash", title: "Businesses raising finance", text: "Lender-ready forecasts and statements." },
    ],
    facts: {
      title: "What you receive each month",
      items: [
        ["Profit & Loss", "vs budget and prior period"],
        ["Balance Sheet", "with debtor and creditor ageing"],
        ["Cash flow", "13-week rolling forecast"],
        ["KPI dashboard", "up to 8 tailored metrics"],
        ["Commentary", "a plain-English summary of what changed"],
      ],
    },
    faqs: [
      { question: "How is this different from my year-end accounts?", answer: "Year-end accounts look backwards and exist for compliance. Management accounts arrive monthly and are designed to help you run the business." },
      { question: "Do I need a minimum size of business?", answer: "No. Even small businesses benefit from a simple monthly pack and a cash forecast. We scale the reporting to fit your business." },
      { question: "Can you help me prepare for a bank loan or investment?", answer: "Yes. We prepare forecasts, historical statements and supporting notes in the format lenders and investors expect." },
    ],
    pricing: { from: "From £229 / month", text: "Quarterly P&L and cash flow check-ins come with Growth; monthly management accounts and forecasting are part of the Cross-Border & Scale plan." },
    images: { ...img("financial-reporting"), heroAlt: "Laptop displaying a financial analytics dashboard", beforeAlt: "Hands counting banknotes", afterAlt: "Team smiling while reviewing a laptop together" },
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
