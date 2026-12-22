/** The next UK Self Assessment online filing and payment deadline, used by the banner and checklist. */
export const selfAssessment = {
  taxYear: "2025/26",
  /** 31 January 2027, end of the day (UK time is GMT in January). */
  deadline: new Date("2027-01-31T23:59:59Z"),
  deadlineLabel: "31 January 2027",
  checklistPath: "/self-assessment-checklist",
};

/** Whole days left until the deadline (0 on the day itself), or null once it has passed. */
export function daysToDeadline(now = new Date()) {
  const ms = selfAssessment.deadline.getTime() - now.getTime();
  if (ms < 0) return null;
  return Math.floor(ms / 864e5);
}
