import type { AppTimelineEvent } from "@/app/src/products/books/ui/transactions/approval/AppTimeline";
import { AppTimeline } from "@/app/src/products/books/ui/transactions/approval/AppTimeline";

export function TransactionAuditTrail({ events }: { events: AppTimelineEvent[] }) {
  return <AppTimeline title="Audit Trail" events={events} />;
}
