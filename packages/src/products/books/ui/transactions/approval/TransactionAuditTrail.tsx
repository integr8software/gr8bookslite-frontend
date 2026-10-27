import type { AppTimelineEvent } from "@gr8books/frontend/products/books/ui/transactions/approval/AppTimeline";
import { AppTimeline } from "@gr8books/frontend/products/books/ui/transactions/approval/AppTimeline";

export function TransactionAuditTrail({ events }: { events: AppTimelineEvent[] }) {
  return <AppTimeline title="Audit Trail" events={events} />;
}
