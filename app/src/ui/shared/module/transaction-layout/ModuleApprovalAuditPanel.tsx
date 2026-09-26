import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { joinClasses, moduleAccentClassNames } from "@/app/src/ui/shared/module/module-table/utils";

export type ModuleApprovalTimelineItem = {
  label: string;
  detail?: string;
  active?: boolean;
  completed?: boolean;
};

type ModuleApprovalAuditPanelProps = {
  attachments?: ReactNode;
  approvalDetails?: ReactNode;
  currentApprover?: string;
  approvalLevel?: string;
  remarks?: string;
  onRemarksChange?: (value: string) => void;
  approvalHistory?: ModuleApprovalTimelineItem[];
  auditTrail?: ModuleApprovalTimelineItem[];
};

export function ModuleApprovalAuditPanel({
  attachments,
  approvalDetails,
  approvalHistory = [],
  auditTrail = [],
  approvalLevel = "Level 1",
  currentApprover = "Pending assignment",
  remarks = "",
  onRemarksChange,
}: ModuleApprovalAuditPanelProps) {
  const hasAttachments = attachments !== undefined && attachments !== null;

  return (
    <div
      className={`grid min-w-0 items-start gap-5 p-4 sm:p-5 ${hasAttachments ? "min-[900px]:grid-cols-[minmax(20rem,0.95fr)_minmax(0,1.65fr)]" : "min-[900px]:grid-cols-1"}`}
    >
      {hasAttachments ? (
        <div className="min-w-0 self-start rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-3 text-sm font-semibold text-darknavy/75">Attachments</div>
          {attachments}
        </div>
      ) : null}
      <div className="grid min-w-0 content-start gap-3 self-start">
        {approvalDetails ?? (
          <div className="grid min-w-0 gap-5 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 sm:p-5">
            <ReadonlyApprovalField label="Current Approver" value={currentApprover} />
            <ReadonlyApprovalField label="Approval Level" value={approvalLevel} />
            <label className="min-w-0 sm:col-span-2">
              <span className="mb-1.5 block text-sm font-semibold text-darknavy/75">Remarks</span>
              <textarea
                value={remarks}
                onChange={(event) => onRemarksChange?.(event.target.value)}
                readOnly={!onRemarksChange}
                placeholder="Enter remarks (optional)..."
                maxLength={500}
                className="h-24 w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-3 text-sm text-darknavy outline-none placeholder:text-darknavy/35 focus:border-[var(--skyblue)] focus:ring-2 focus:ring-[rgb(var(--skyblue-rgb)/0.15)] read-only:bg-slate-100/80"
              />
              <span className="mt-1 block text-right text-xs text-darknavy/45">{remarks.length}/500</span>
            </label>
          </div>
        )}
        <div className="grid min-w-0 gap-5 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 sm:p-5">
          <TimelinePanel title="Approval History" items={approvalHistory} emptyLabel="No approval activity" />
          <TimelinePanel title="Audit Trail" items={auditTrail} emptyLabel="No audit activity" />
        </div>
      </div>
    </div>
  );
}

function ReadonlyApprovalField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="mb-1.5 text-sm font-semibold text-darknavy/75">{label}</div>
      <div className="min-h-11 truncate rounded-md border border-slate-200 bg-slate-100/80 px-3 py-2.5 text-sm font-medium text-darknavy/75">
        {value}
      </div>
    </div>
  );
}

function TimelinePanel({ title, items, emptyLabel }: { title: string; items: ModuleApprovalTimelineItem[]; emptyLabel: string }) {
  return (
    <div className="min-w-0 border-l border-slate-200 pl-4">
      <div
        className={joinClasses(
          "mb-3 border-b pb-2 text-sm font-bold",
          moduleAccentClassNames.iconText,
          "border-[rgb(var(--skyblue-rgb)/0.35)]",
        )}
      >
        {title}
      </div>
      {items.length > 0 ? (
        <div className="relative grid gap-3 before:absolute before:bottom-2 before:left-[9px] before:top-2 before:w-px before:bg-slate-300">
          {items.map((item, index) => (
            <div key={`${item.label}-${index}`} className="relative min-h-8 pl-7 text-xs leading-4 text-darknavy/65">
              <span
                className={joinClasses(
                  "absolute left-0 top-0 grid h-5 w-5 place-items-center rounded-full border-2 text-[10px] font-bold leading-none",
                  item.completed
                    ? joinClasses(
                        moduleAccentClassNames.solidBackground,
                        moduleAccentClassNames.solidContrastText,
                        "border-[var(--skyblue)]",
                      )
                    : item.active
                      ? joinClasses("bg-white", moduleAccentClassNames.softBorder, moduleAccentClassNames.iconText)
                      : "border-slate-300 bg-white text-slate-400",
                )}
              >
                {item.completed ? <Check className="h-3 w-3" strokeWidth={3} /> : index + 1}
              </span>
              <div className="font-semibold text-darknavy/80">{item.label}</div>
              {item.detail ? <div className="text-[11px] leading-4">{item.detail}</div> : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-[10px] text-darknavy/45">{emptyLabel}</div>
      )}
    </div>
  );
}
