/**
 * Tax deadline and VAT threshold rules used by the free checkers. General guidance only: the pages say so,
 * and anyone close to a deadline or threshold is pointed to a call. Dates are handled in UTC, day precision.
 */

export type Deadline = { date: Date; title: string; detail?: string };

const DAY = 864e5;

export function utc(y: number, m: number, d: number) {
  return new Date(Date.UTC(y, m, d));
}

export function today() {
  const n = new Date();
  return utc(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate());
}

/** Same day n months later, clamped to the month's last day (31 Mar + 1 month = 30 Apr). */
export function addMonths(d: Date, n: number) {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + n;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return utc(y, m, Math.min(d.getUTCDate(), last));
}

export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);

export function formatDate(d: Date) {
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** "31 March 2026", for labels inside titles. */
export function formatShort(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function daysUntil(d: Date, from = today()) {
  return Math.round((d.getTime() - from.getTime()) / DAY);
}

const upcoming = (list: Deadline[], from: Date, count: number) =>
  list.filter((x) => x.date >= from).sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, count);

/** UK Self Assessment for sole traders and partners: the tax year ends 5 April. */
export function ukSelfAssessment(from = today()): Deadline[] {
  const out: Deadline[] = [];
  for (let y = from.getUTCFullYear() - 2; y <= from.getUTCFullYear() + 1; y++) {
    const year = `${y}/${String((y + 1) % 100).padStart(2, "0")}`; // tax year 6 Apr y – 5 Apr y+1
    out.push(
      { date: utc(y + 1, 9, 5), title: `Register for Self Assessment (${year}), if new to it` },
      { date: utc(y + 1, 9, 31), title: `Paper tax return due (${year})` },
      {
        date: utc(y + 2, 0, 31),
        title: `Online tax return and tax owed (${year})`,
        detail: "Also your first payment on account for the next year, if you make them.",
      },
      { date: utc(y + 2, 6, 31), title: `Second payment on account (${y + 1}/${String((y + 2) % 100).padStart(2, "0")})` },
    );
  }
  return upcoming(out, from, 4);
}

/** UK limited company deadlines from its accounting year end (the most recent or next one). */
export function ukCompany(yearEnd: Date, from = today()): Deadline[] {
  const out: Deadline[] = [];
  for (let k = -2; k <= 2; k++) {
    const ye = addMonths(yearEnd, 12 * k);
    const label = `year ended ${formatShort(ye)}`;
    out.push(
      { date: addMonths(ye, 9), title: `Annual accounts to Companies House (${label})`, detail: "For a private company after its first year." },
      { date: addDays(addMonths(ye, 9), 1), title: `Corporation Tax payment (${label})` },
      { date: addMonths(ye, 12), title: `Company Tax Return, CT600 (${label})` },
    );
  }
  return upcoming(out, from, 4);
}

/** UK VAT returns (Making Tax Digital): due one month and seven days after each quarter end. */
export function ukVat(firstQuarterEndMonth: number, from = today()): Deadline[] {
  const out: Deadline[] = [];
  for (let y = from.getUTCFullYear() - 1; y <= from.getUTCFullYear() + 1; y++) {
    for (let q = 0; q < 4; q++) {
      const end = utc(y, firstQuarterEndMonth + 3 * q + 1, 0); // last day of the quarter's final month
      // One calendar month after the quarter end is the end of the next month, then seven days.
      const due = addDays(utc(end.getUTCFullYear(), end.getUTCMonth() + 2, 0), 7);
      out.push({ date: due, title: `VAT return and payment (quarter to ${formatShort(end)})` });
    }
  }
  return upcoming(out, from, 3);
}

/** Ireland: income tax (Form 11) for the self-employed; tax year is the calendar year. */
export function ieIncomeTax(from = today()): Deadline[] {
  const out: Deadline[] = [];
  for (let y = from.getUTCFullYear() - 1; y <= from.getUTCFullYear() + 1; y++) {
    out.push({
      date: utc(y + 1, 9, 31),
      title: `Form 11 return for ${y}, balance of ${y} tax and preliminary tax for ${y + 1}`,
      detail: "Revenue usually allows extra time into November when you file and pay through ROS.",
    });
  }
  return upcoming(out, from, 2);
}

/** Ireland: Corporation Tax return (CT1) is due on the 23rd of the ninth month after the year end. */
export function ieCompany(yearEnd: Date, from = today()): Deadline[] {
  const out: Deadline[] = [];
  for (let k = -2; k <= 2; k++) {
    const ye = addMonths(yearEnd, 12 * k);
    const nine = addMonths(utc(ye.getUTCFullYear(), ye.getUTCMonth(), 1), 9);
    out.push({
      date: utc(nine.getUTCFullYear(), nine.getUTCMonth(), 23),
      title: `CT1 return and balance of Corporation Tax (year ended ${formatShort(ye)})`,
    });
  }
  return upcoming(out, from, 2);
}

/** Ireland VAT: two-monthly returns, due the 19th (23rd through ROS) of the month after each period. */
export function ieVat(from = today()): Deadline[] {
  const out: Deadline[] = [];
  for (let y = from.getUTCFullYear() - 1; y <= from.getUTCFullYear() + 1; y++) {
    for (let p = 0; p < 6; p++) {
      const end = utc(y, 2 * p + 2, 0);
      const month = addMonths(utc(end.getUTCFullYear(), end.getUTCMonth(), 1), 1);
      out.push({
        date: utc(month.getUTCFullYear(), month.getUTCMonth(), 23),
        title: `VAT3 return and payment (period to ${formatShort(end)})`,
        detail: "The 23rd applies when you file and pay through ROS; otherwise the 19th.",
      });
    }
  }
  return upcoming(out, from, 3);
}

export const vatThresholds = {
  uk: { register: 90_000, deregister: 88_000 },
  ie: { goods: 85_000, services: 42_500 },
};
