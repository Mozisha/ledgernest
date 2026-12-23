"use client";

import Link from "next/link";
import { useState } from "react";
import { vatThresholds } from "@/lib/deadlines";
import { ReminderSignup } from "./ReminderSignup";

type Country = "uk" | "ie";

const field = "mt-2 w-full rounded-lg border border-line bg-white px-4 py-3 text-ink";
const label = "block text-[0.92rem] font-medium text-nest-900";

const parse = (v: string) => {
  const n = Number(v.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-[0.9rem] transition-colors ${
        active ? "border-nest-900 bg-nest-900 text-ivory" : "border-line text-nest-900 hover:border-outline"
      }`}
    >
      {children}
    </button>
  );
}

export function VatChecker() {
  const [country, setCountry] = useState<Country>("uk");
  const [turnover, setTurnover] = useState("");
  const [next30, setNext30] = useState("");
  const [supplies, setSupplies] = useState<"goods" | "services">("services");

  const money = (n: number) =>
    new Intl.NumberFormat(country === "uk" ? "en-GB" : "en-IE", {
      style: "currency",
      currency: country === "uk" ? "GBP" : "EUR",
      maximumFractionDigits: 0,
    }).format(n);

  const amount = parse(turnover);
  const future = parse(next30);
  const threshold = country === "uk" ? vatThresholds.uk.register : vatThresholds.ie[supplies];
  const share = Math.min(100, Math.round((amount / threshold) * 100));
  const entered = turnover.trim() !== "";

  let tone: "over" | "close" | "fine" = "fine";
  let headline = "";
  let body = "";
  if (country === "uk" && future > threshold) {
    tone = "over";
    headline = "You need to register for VAT now";
    body = `If you expect sales over ${money(threshold)} in the next 30 days alone, you must register by the end of those 30 days.`;
  } else if (amount > threshold) {
    tone = "over";
    headline = "You're over the VAT threshold";
    body =
      country === "uk"
        ? `Your taxable turnover is over ${money(threshold)}. You must register within 30 days of the end of the month you went over.`
        : `Your turnover is over the ${money(threshold)} threshold for ${supplies}. You need to register with Revenue.`;
  } else if (share >= 80) {
    tone = "close";
    headline = `You're at ${share}% of the threshold`;
    body = `${money(threshold - amount)} to go. Keep a close eye on your sales each month, and talk to us before you cross it.`;
  } else {
    headline = `You're at ${share}% of the threshold`;
    body = `${money(threshold - amount)} below the ${money(threshold)} threshold. Check again as your sales grow.`;
  }

  const toneClass = { over: "bg-[#fef3f2] text-[#7a271a]", close: "bg-[#fffaeb] text-[#7a2e0e]", fine: "bg-[#ecfdf3] text-[#054f31]" }[tone];
  const bar = { over: "bg-[#d92d20]", close: "bg-[#f79009]", fine: "bg-[#12b76a]" }[tone];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-14">
      <form className="space-y-7 rounded-3xl border border-line bg-white p-7 sm:p-9" onSubmit={(e) => e.preventDefault()}>
        <div>
          <span className={label}>Where is your business?</span>
          <div className="mt-2 flex gap-2">
            <Pill active={country === "uk"} onClick={() => setCountry("uk")}>
              UK
            </Pill>
            <Pill active={country === "ie"} onClick={() => setCountry("ie")}>
              Ireland
            </Pill>
          </div>
        </div>
        {country === "ie" ? (
          <div>
            <span className={label}>What do you mostly sell?</span>
            <div className="mt-2 flex gap-2">
              <Pill active={supplies === "services"} onClick={() => setSupplies("services")}>
                Services
              </Pill>
              <Pill active={supplies === "goods"} onClick={() => setSupplies("goods")}>
                Goods
              </Pill>
            </div>
            <p className="mt-1.5 text-[0.82rem] text-muted">The goods threshold usually applies when 90% or more of your sales are goods.</p>
          </div>
        ) : null}
        <div>
          <label htmlFor="turnover" className={label}>
            {country === "uk" ? "Taxable sales in the last 12 months" : "Sales this year (expected)"}
          </label>
          <input
            id="turnover"
            inputMode="decimal"
            placeholder={country === "uk" ? "e.g. 72,000" : "e.g. 35,000"}
            value={turnover}
            onChange={(e) => setTurnover(e.target.value)}
            className={field}
          />
          <p className="mt-1.5 text-[0.82rem] text-muted">
            {country === "uk"
              ? "Your total sales, not profit, over any rolling 12 months. Leave out VAT-exempt sales."
              : "Your total sales for the calendar year, not profit."}
          </p>
        </div>
        {country === "uk" ? (
          <div>
            <label htmlFor="next30" className={label}>
              Expected sales in the next 30 days alone <span className="font-normal text-muted">(optional)</span>
            </label>
            <input id="next30" inputMode="decimal" placeholder="e.g. 5,000" value={next30} onChange={(e) => setNext30(e.target.value)} className={field} />
          </div>
        ) : null}
      </form>

      <div aria-live="polite">
        <h2 className="display text-[1.5rem] text-nest-900 sm:text-[1.8rem]">
          The {country === "uk" ? "UK" : "Irish"} threshold is {money(threshold)}
        </h2>
        {entered || future > threshold ? (
          <div className={`mt-6 rounded-3xl p-6 sm:p-8 ${toneClass}`}>
            <p className="display text-[1.3rem]">{headline}</p>
            <p className="mt-2">{body}</p>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/70" aria-hidden>
              <div className={`h-full rounded-full ${bar}`} style={{ width: `${share}%` }} />
            </div>
            {tone !== "fine" ? (
              <Link href="/contact#book" className="mt-5 inline-block font-semibold underline underline-offset-4">
                Book a free call about registering
              </Link>
            ) : null}
          </div>
        ) : (
          <p className="mt-6 text-muted">Enter your sales to see how close you are.</p>
        )}

        <p className="mt-5 text-[0.82rem] leading-relaxed text-muted">
          General guidance, not tax advice. Other rules can apply, for example to businesses based outside the{" "}
          {country === "uk" ? "UK" : "country"}, to cross-border sales and to some types of business. If you&rsquo;re
          unsure, book a call.
        </p>

        <div className="mt-8">
          <ReminderSignup
            source={`vat-check-${country}`}
            title="Get VAT reminders by email"
            text="We'll remind you to check your turnover each quarter and let you know if the thresholds change."
          />
        </div>
      </div>
    </div>
  );
}
