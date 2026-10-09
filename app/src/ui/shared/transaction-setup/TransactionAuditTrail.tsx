import type { AppTimelineEvent } from "@/app/src/ui/shared/app/AppTimeline";
import { AppTimeline } from "@/app/src/ui/shared/app/AppTimeline";

export function TransactionAuditTrail({ events }: { events: AppTimelineEvent[] }) {
  return <AppTimeline title="Audit Trail" events={events} />;
}
