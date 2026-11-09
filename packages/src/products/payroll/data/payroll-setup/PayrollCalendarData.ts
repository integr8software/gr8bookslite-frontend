export type PayrollCalendarRule = {
  [field: string]: string | undefined;
  frequency?: string;
  firstCutoff?: string;
  firstPayoutDay?: string;
  secondCutoff?: string;
  secondPayoutDay?: string;
};

export type PayrollCalendarPeriod = {
  key: string;
  cutoff: string;
  dateFrom: string;
  dateTo: string;
  payDate: string;
};

export type PayrollCalendarResult = { periods: PayrollCalendarPeriod[]; error: string | null };

function date(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month, day));
}

function iso(value: Date) {
  return value.toISOString().slice(0, 10);
}

function parseIso(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) || iso(parsed) !== value ? null : parsed;
}

export function parsePayrollCutoffWindow(value: string) {
  const match = value.trim().match(/^(\d{1,2})\s*[–-]\s*(\d{1,2}|end(?: of month)?)$/i);
  if (!match) return null;
  const start = Number(match[1]);
  const end: number | "end" = /^end/i.test(match[2]) ? "end" : Number(match[2]);
  if (start < 1 || start > 31 || (typeof end === "number" && (end < 1 || end > 31))) return null;
  return { start, end };
}

export function formatPayrollCutoffWindow(start: number, end: number | "end") {
  return `${start}–${end === "end" ? "end of month" : end}`;
}

export function parsePayrollPayoutRule(value: string) {
  const match = value.trim().match(/^(\d{1,2})(?:st|nd|rd|th)?(?:\s+(next|same)\s+month)?$/i);
  if (!match) return null;
  const day = Number(match[1]);
  return day >= 1 && day <= 31 ? { day, nextMonth: match[2]?.toLowerCase() === "next" } : null;
}

export function formatPayrollPayoutRule(day: number, nextMonth: boolean) {
  return `${day}${nextMonth ? " next month" : ""}`;
}

function monthlyPeriod(year: number, month: number, windowText: string, payoutText: string, cutoff: string): PayrollCalendarPeriod | null {
  const window = parsePayrollCutoffWindow(windowText);
  const payout = parsePayrollPayoutRule(payoutText);
  if (!window || !payout) return null;
  const endMonth = month + (typeof window.end === "number" && window.end < window.start ? 1 : 0);
  const from = date(year, month, window.start);
  const to = window.end === "end" ? date(year, endMonth + 1, 0) : date(year, endMonth, window.end);
  const paid = date(year, endMonth + (payout.nextMonth ? 1 : 0), payout.day);
  if (from.getUTCMonth() !== ((month % 12) + 12) % 12 || paid.getUTCDate() !== payout.day || paid < to) return null;
  if (window.end !== "end" && to.getUTCDate() !== window.end) return null;
  return { key: `${iso(from)}-${cutoff}`, cutoff, dateFrom: iso(from), dateTo: iso(to), payDate: iso(paid) };
}

function generateMonthly(template: PayrollCalendarRule, year: number): PayrollCalendarResult {
  const semiMonthly = template.frequency === "Semi-monthly";
  const periods: PayrollCalendarPeriod[] = [];
  for (let month = 0; month < 12; month += 1) {
    const first = monthlyPeriod(year, month, template.firstCutoff ?? "", template.firstPayoutDay ?? "", semiMonthly ? "First" : "Monthly");
    if (!first)
      return {
        periods: [],
        error:
          "Use cutoff format 1–15 or 16–end of month, and payout format 25 or 5 next month. Pay date must be on or after the period end.",
      };
    periods.push(first);
    if (semiMonthly) {
      const second = monthlyPeriod(year, month, template.secondCutoff ?? "", template.secondPayoutDay ?? "", "Second");
      if (!second) return { periods: [], error: "Enter a valid second cutoff and payout rule for the semi-monthly schedule." };
      periods.push(second);
    }
  }
  periods.sort((a, b) => a.dateFrom.localeCompare(b.dateFrom));
  for (let index = 1; index < periods.length; index += 1) {
    const dayAfterPrevious = new Date(`${periods[index - 1].dateTo}T00:00:00.000Z`);
    dayAfterPrevious.setUTCDate(dayAfterPrevious.getUTCDate() + 1);
    if (periods[index].dateFrom !== iso(dayAfterPrevious)) {
      return { periods: [], error: "Cutoff windows must form consecutive periods without gaps or overlaps." };
    }
  }
  return { periods, error: null };
}

function generateWeekly(template: PayrollCalendarRule, year: number): PayrollCalendarResult {
  const anchor = parseIso(template.firstCutoff ?? "");
  const offset = (template.firstPayoutDay ?? "").trim().match(/^(\d{1,2})\s+days?\s+after\s+cutoff$/i);
  if (!anchor || !offset)
    return {
      periods: [],
      error:
        "For weekly or bi-weekly schedules, enter the first period start as YYYY-MM-DD and payout as, for example, 5 days after cutoff.",
    };
  const cycleDays = template.frequency === "Weekly" ? 7 : 14;
  const payOffset = Number(offset[1]);
  if (payOffset > 31) return { periods: [], error: "Choose 0 to 31 days after the period end for payout." };
  const millisecondsPerDay = 86_400_000;
  const yearStart = date(year, 0, 1).getTime();
  const yearEnd = date(year, 11, 31).getTime();
  const cyclesBeforeYear = Math.max(0, Math.floor((yearStart - anchor.getTime()) / (cycleDays * millisecondsPerDay)));
  const periods: PayrollCalendarPeriod[] = [];
  for (
    let start = anchor.getTime() + cyclesBeforeYear * cycleDays * millisecondsPerDay;
    start <= yearEnd;
    start += cycleDays * millisecondsPerDay
  ) {
    const end = start + (cycleDays - 1) * millisecondsPerDay;
    if (end < yearStart) continue;
    const from = new Date(start);
    periods.push({
      key: iso(from),
      cutoff: template.frequency ?? "",
      dateFrom: iso(from),
      dateTo: iso(new Date(end)),
      payDate: iso(new Date(end + payOffset * millisecondsPerDay)),
    });
  }
  return { periods, error: null };
}

export function generatePayrollCalendar(template: PayrollCalendarRule, year: number): PayrollCalendarResult {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return { periods: [], error: "Choose a year from 2000 to 2100." };
  if (template.frequency === "Monthly" || template.frequency === "Semi-monthly") return generateMonthly(template, year);
  if (template.frequency === "Weekly" || template.frequency === "Bi-weekly") return generateWeekly(template, year);
  return { periods: [], error: "Set a valid pay frequency in the selected Payroll Group." };
}
