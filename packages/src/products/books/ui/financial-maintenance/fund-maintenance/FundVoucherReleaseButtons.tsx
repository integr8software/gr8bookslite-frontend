"use client";

import { useState } from "react";
import { Banknote, Undo2 } from "lucide-react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";

type FundVoucherReleaseButtonsProps = {
  voucherNo: string;
  isApproved: boolean;
  releasedAt?: string | null;
  /** Replenishment that already includes this voucher; its release can no longer be undone. */
  replenishmentNo?: string | null;
  disabled?: boolean;
  /** Fund opening voucher (paid before the fund was set up): never released or undone here. */
  openingSource?: string | null;
  /** Runs the release or undo; resolves true on success. */
  onAction: (action: "release" | "undo", reason?: string) => Promise<boolean>;
};

/**
 * Release Cash / Undo Release on an approved PCV or RF (decision 2026-11-28).
 * Only released vouchers reduce the fund's cash; an undo needs a reason and is blocked once replenished.
 */
export function FundVoucherReleaseButtons({ voucherNo, isApproved, releasedAt, replenishmentNo, disabled, openingSource, onAction }: FundVoucherReleaseButtonsProps) {
  const [dialog, setDialog] = useState<"release" | "undo" | null>(null);
  const [reason, setReason] = useState("");
  const [isPending, setIsPending] = useState(false);
  // An opening voucher changes only through its fund opening (decision 2026-12-01).
  if (openingSource) return <ModuleStatusBadge status={openingSource === "EXTERNAL" ? "Opening · Historical" : "Opening · Adopted"} />;
  if (!isApproved) return null;
  // The backend refuses an undo once a replenishment holds the voucher; do not offer it.
  if (releasedAt && replenishmentNo) return null;

  const close = () => {
    setDialog(null);
    setReason("");
  };

  return (
    <>
      {releasedAt ? (
        <ModuleActionButton variant="secondary" icon={Undo2} label="Undo Release" disabled={disabled} onAction={() => setDialog("undo")} />
      ) : (
        <ModuleActionButton icon={Banknote} label="Release Cash" disabled={disabled} onAction={() => setDialog("release")} />
      )}
      {dialog ? (
        <AppDialog
          isOpen
          title={dialog === "release" ? "Release Cash?" : "Undo Cash Release?"}
          description={
            dialog === "release"
              ? `Record that the cash of ${voucherNo} was handed out now. The fund's cash on hand decreases.`
              : `The cash of ${voucherNo} returns to the fund's cash on hand. Enter why the release is undone.`
          }
          confirmLabel={dialog === "release" ? "Release Cash" : "Undo Release"}
          tone={dialog === "release" ? "question" : "warning"}
          isPending={isPending}
          isConfirmDisabled={dialog === "undo" && !reason.trim()}
          content={
            dialog === "undo" ? (
              <label className="block text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-darknavy/70">
                  Reason <span className="text-rose-500">*</span>
                </span>
                <textarea
                  value={reason}
                  maxLength={500}
                  rows={3}
                  onChange={(event) => setReason(event.target.value)}
                  className="mt-1.5 w-full rounded-md border border-darknavy/15 p-2.5 text-sm text-darknavy outline-none focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                />
              </label>
            ) : undefined
          }
          onCancel={close}
          onConfirm={async () => {
            setIsPending(true);
            const ok = await onAction(dialog, dialog === "undo" ? reason.trim() : undefined);
            setIsPending(false);
            if (ok) close();
          }}
        />
      ) : null}
    </>
  );
}
