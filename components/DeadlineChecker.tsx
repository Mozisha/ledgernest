"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarClock } from "lucide-react";
import {
  daysUntil,
  formatDate,
  ieCompany,
  ieIncomeTax,
  ieVat,
  today,
  ukCompany,
  ukSelfAssessment,
  ukVat,
  utc,
  type Deadline,
} from "@/lib/deadlines";
import { ReminderSignup } from "./ReminderSignup";

type Country = "uk" | "ie";
type Kind = "sole" | "ltd";

const quarterPatterns = [
  { value: 2, label: "March, June, September, December" },
  { value: 0, label: "January, April, July, October" },
  { value: 1, label: "February, May, August, November" },
];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const field = "mt-2 w-full rounded-lg border border-line bg-white px-4 py-3 text-ink";
const label = "block text-[0.92rem] font-medium text-nest-900";

function Choice<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-2" role="radiogroup">
      {options.map((o) => (
        <label
          key={o.value}
          className={`cursor-pointer rounded-full border px-4 py-2 text-[0.9rem] transition-colors ${
            value === o.value ? "border-nest-900 bg-nest-900 text-ivory" : "border-line text-nest-900 hover:border-outline"
          }`}
        >
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
          {o.label}
        </label>
      ))}
    </div>
  );
}

export function DeadlineChecker() {
  const [country, setCountry] = useState<Country>("uk");
  const [kind, setKind] = useState<Kind>("sole");
  const [yearEnd, setYearEnd] = useState("");
  const [vat, setVat] = useState<"yes" | "no">("no");
  const [quarters, setQuarters] = useState(2);

  // Today's date comes from the browser after load, so the pre-built page never shows a stale list.
  const [from, setFrom] = useState<Date | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the date is only known in the browser
    setFrom(today());
  }, []);
  const ye = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(yearEnd);
    return m ? utc(+m[1], +m[2] - 1, +m[3]) : null;
  }, [yearEnd]);

  const list: Deadline[] = useMemo(() => {
    const out: Deadline[] = [];
    if (!from) return out;
    if (kind === "sole") out.push(...(country === "uk" ? ukSelfAssessment(from) : ieIncomeTax(from)));
    if (kind === "ltd" && ye) out.push(...(country === "uk" ? ukCompany(ye, from) : ieCompany(ye, from)));
    if (vat === "yes") out.push(...(country === "uk" ? ukVat(quarters, from) : ieVat(from)));
    return out.sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [from, country, kind, ye, vat, quarters]);

  const needsYearEnd = kind === "ltd" && !ye;
  const urgent = !!from && list.some((d) => daysUntil(d.date, from) <= 14);

  // Mailchimp tag, e.g. "deadlines-uk-ltd-ye-mar-vat-q-mar", so reminders can go to the right group.
  const source = [
    "deadlines",
    country,
    kind,
    kind === "ltd" && ye ? `ye-${months[ye.getUTCMonth()].toLowerCase()}` : "",
    vat === "yes" ? (country === "uk" ? `vat-q-${months[quarters].toLowerCase()}` : "vat") : "",
  ]
    .filter(Boolean)
    .join("-");

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-14">
      <form className="space-y-7 rounded-3xl border border-line bg-white p-7 sm:p-9" onSubmit={(e) => e.preventDefault()}>
        <div>
          <span className={label}>Where is your business?</span>
          <Choice name="country" value={country} onChange={setCountry} options={[{ value: "uk", label: "UK" }, { value: "ie", label: "Ireland" }]} />
        </div>
        <div>
          <span className={label}>How do you trade?</span>
          <Choice
            name="kind"
            value={kind}
            onChange={setKind}
            options={[
              { value: "sole", label: "Sole trader or partner" },
              { value: "ltd", label: "Limited company" },
            ]}
          />
        </div>
        {kind === "ltd" ? (
          <div>
            <label htmlFor="ye" className={label}>
              Your company&rsquo;s accounting year end
            </label>
            <input id="ye" type="date" value={yearEnd} onChange={(e) => setYearEnd(e.target.value)} className={field} />
            <p className="mt-1.5 text-[0.82rem] text-muted">The last day of your financial year, e.g. 31 March 2026.</p>
          </div>
        ) : null}
        <div>
          <span className={label}>Are you VAT registered?</span>
          <Choice name="vat" value={vat} onChange={setVat} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} />
        </div>
        {vat === "yes" && country === "uk" ? (
          <div>
            <label htmlFor="quarters" className={label}>
              Your VAT quarters end in
            </label>
            <select id="quarters" value={quarters} onChange={(e) => setQuarters(Number(e.target.value))} className={field}>
              {quarterPatterns.map((q) => (
                <option key={q.value} value={q.value}>
                  {q.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </form>

      <div aria-live="polite">
        <h2 className="display flex items-center gap-3 text-[1.5rem] text-nest-900 sm:text-[1.8rem]">
          <CalendarClock className="h-6 w-6 text-nest-800" aria-hidden /> Your next deadlines
        </h2>
        {needsYearEnd ? (
          <p className="mt-6 text-muted">Enter your company&rsquo;s year end to see its deadlines.</p>
        ) : (
          <ol className="mt-6 divide-y divide-line rounded-3xl border border-line bg-white">
            {list.map((d) => {
              const days = daysUntil(d.date, from!);
              return (
                <li key={d.title + d.date.toISOString()} className="flex flex-col gap-1 p-5 sm:flex-row sm:items-start sm:gap-6 sm:p-6">
                  <div className="sm:w-56 sm:flex-none">
                    <p className="font-semibold text-nest-900">{formatDate(d.date)}</p>
                    <p className={`text-[0.85rem] ${days <= 14 ? "font-semibold text-[#b42318]" : "text-muted"}`}>
                      {days === 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"} left`}
                    </p>
                  </div>
                  <div>
                    <p className="text-nest-900">{d.title}</p>
                    {d.detail ? <p className="mt-1 text-[0.85rem] text-muted">{d.detail}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {urgent ? (
          <div className="mt-5 flex gap-3 rounded-2xl bg-[#fef3f2] p-5 text-[#7a271a]">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-none" aria-hidden />
            <p>
              A deadline is less than 14 days away.{" "}
              <Link href="/contact#book" className="font-semibold underline underline-offset-4">
                Book a free call
              </Link>{" "}
              and we&rsquo;ll tell you what we can still do in time.
            </p>
          </div>
        ) : null}

        <p className="mt-5 text-[0.82rem] leading-relaxed text-muted">
          General guidance for common situations, not tax advice. Your own dates can differ, for example in a
          company&rsquo;s first year, if HMRC or Revenue set a different date, or under special schemes.
        </p>

        <div className="mt-8">
          <ReminderSignup
            source={source}
            title="Get reminders by email"
            text="We'll email you ahead of the deadlines that apply to you, so nothing sneaks up."
          />
        </div>
      </div>
    </div>
  );
}
