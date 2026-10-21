import type { AppTimelineEvent } from "@gr8books/books/ui/transactions/approval/AppTimeline";
import { AppTimeline } from "@gr8books/books/ui/transactions/approval/AppTimeline";

export function TransactionAuditTrail({ events }: { events: AppTimelineEvent[] }) {
  return <AppTimeline title="Audit Trail" events={events} />;
}
