import type { PettyCashVoucherRecord } from "@/app/src/products/accounting/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { TransactionAuditTrail } from "@/app/src/products/accounting/ui/transactions/approval/TransactionAuditTrail";
import type { PettyCashVoucherAuditEvent } from "@/app/src/products/accounting/services/cash-disbursement/petty-cash-voucher/PettyCashVoucherApi";

export function PettyCashVoucherAuditTrail({ record, auditEvents = [] }: { record?: PettyCashVoucherRecord | null; auditEvents?: PettyCashVoucherAuditEvent[] }) {
  const statusLabel = record?.status === "Saved" ? "Saved" : "Draft";
  const events = auditEvents.length
    ? auditEvents.map((event) => ({ label: event.label, detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}` }))
    : !record
      ? [{ label: "Not saved", detail: "Audit events will appear after this voucher is saved." }]
      : [
          { label: "Created", detail: `${record.createdBy} · ${new Date(record.createdAt).toLocaleString()}` },
          ...(record.updatedAt !== record.createdAt
            ? [{ label: `Modified (${statusLabel})`, detail: `${record.updatedBy} · ${new Date(record.updatedAt).toLocaleString()}` }]
            : []),
        ];

  return <TransactionAuditTrail events={events} />;
}
