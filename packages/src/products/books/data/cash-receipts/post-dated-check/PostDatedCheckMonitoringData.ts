import type {
  PostDatedCheckMonitorCheck,
  PostDatedCheckMonitorFilter,
  PostDatedCheckMonitorRow,
  PostDatedCheckMonitorStatus,
  PostDatedCheckMonitorSummary,
  PostDatedCheckMonitorTotal,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";

const DueSoonDays = 7;
const MillisecondsPerDay = 86_400_000;

export function getDaysToMaturity(pdcDate: string, today: string) {
  return Math.round((Date.parse(`${pdcDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / MillisecondsPerDay);
}

export function getMaturityStatus(daysToMaturity: number): Exclude<PostDatedCheckMonitorStatus, "Released"> {
  if (daysToMaturity <= 0) return "Matured";
  return daysToMaturity <= DueSoonDays ? "Due Soon" : "Not Yet Due";
}

export function createPostDatedCheckMonitorRows(checks: PostDatedCheckMonitorCheck[], today: string): PostDatedCheckMonitorRow[] {
  return checks.map((check) => {
    const daysToMaturity = getDaysToMaturity(check.pdcDate, today);
    return { ...check, daysToMaturity, status: check.releaseId ? "Released" : getMaturityStatus(daysToMaturity) };
  });
}

export function matchesPostDatedCheckMonitorFilter(row: PostDatedCheckMonitorRow, filter: PostDatedCheckMonitorFilter) {
  if (filter === "all") return true;
  if (filter === "On Hand") return row.status !== "Released";
  return row.status === filter;
}

export function summarizePostDatedCheckMonitorRows(rows: PostDatedCheckMonitorRow[]): PostDatedCheckMonitorSummary {
  const total = (filter: PostDatedCheckMonitorFilter): PostDatedCheckMonitorTotal => {
    const matches = rows.filter((row) => matchesPostDatedCheckMonitorFilter(row, filter));
    return { count: matches.length, amount: matches.reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100 };
  };
  return {
    total: total("all"),
    onHand: total("On Hand"),
    notYetDue: total("Not Yet Due"),
    dueSoon: total("Due Soon"),
    matured: total("Matured"),
    released: total("Released"),
  };
}

export function formatDaysToMaturity(row: Pick<PostDatedCheckMonitorRow, "daysToMaturity" | "status">) {
  if (row.status === "Released") return "—";
  if (row.daysToMaturity === 0) return "Today";
  const days = Math.abs(row.daysToMaturity);
  const label = `${days} day${days === 1 ? "" : "s"}`;
  return row.daysToMaturity < 0 ? `${label} ago` : label;
}
