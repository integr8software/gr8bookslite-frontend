import type { PettyCashVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import { TransactionAuditTrail } from "@gr8books/frontend/products/books/ui/transactions/approval/TransactionAuditTrail";
import type { PettyCashVoucherAuditEvent } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherApi";

export function PettyCashVoucherAuditTrail({ record, auditEvents = [] }: { record?: PettyCashVoucherRecord | null; auditEvents?: PettyCashVoucherAuditEvent[] }) {
  const statusLabel = record?.status === "Approved" ? "Approved" : "Draft";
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
