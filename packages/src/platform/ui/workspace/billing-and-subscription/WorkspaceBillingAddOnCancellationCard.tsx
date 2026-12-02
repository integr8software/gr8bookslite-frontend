"use client";

import { useState, type ReactNode } from "react";
import { PackagePlus } from "lucide-react";
import {
  WorkspaceBillingAddOnAllEndNote,
  WorkspaceBillingAddOnEmptyLabels,
  WorkspaceBillingAddOnUnitTypeLabels,
} from "@gr8books/frontend/platform/constants/workspace/billing-and-subscription/WorkspaceBillingSubscriptionConstants";
import {
  buildWorkspaceBillingAddOnCancelDescription,
  getWorkspaceBillingAddOnKey,
} from "@gr8books/frontend/platform/data/workspace/billing-and-subscription/WorkspaceBillingAddOnCancellationData";
import {
  formatWorkspaceBillingDate,
  formatWorkspaceBillingExactAmount,
} from "@gr8books/frontend/platform/data/workspace/billing-and-subscription/WorkspaceBillingSubscriptionData";
import type {
  WorkspaceBillingAddOnCancellationTarget,
  WorkspaceBillingCompanyAccount,
} from "@gr8books/frontend/platform/types/workspace/billing-and-subscription/WorkspaceBillingSubscriptionTypes";
import { SectionTitle } from "@gr8books/frontend/platform/ui/workspace/billing-and-subscription/WorkspaceBillingSubscriptionParts";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

type WorkspaceBillingAddOnCancellationCardProps = {
  account: WorkspaceBillingCompanyAccount;
  /** The whole subscription is scheduled to cancel, so every add-on ends with it. */
  isReadOnly: boolean;
  pendingKeys: ReadonlySet<string>;
  onCancel: (target: WorkspaceBillingAddOnCancellationTarget, name: string) => Promise<void>;
  onUndo: (target: WorkspaceBillingAddOnCancellationTarget, name: string) => Promise<void>;
};

type Row = {
  canCancel?: boolean;
  detail: string;
  isScheduled: boolean;
  name: string;
  target: WorkspaceBillingAddOnCancellationTarget;
};

export function WorkspaceBillingAddOnCancellationCard({
  account,
  isReadOnly,
  pendingKeys,
  onCancel,
  onUndo,
}: WorkspaceBillingAddOnCancellationCardProps) {
  const [candidate, setCandidate] = useState<{ name: string; target: WorkspaceBillingAddOnCancellationTarget } | null>(null);
  const { users, units, modules } = account.cancellableAddOns;
  const endDate = account.addOnsEndAt ? formatWorkspaceBillingDate(account.addOnsEndAt) : null;
  const candidateKey = candidate ? getWorkspaceBillingAddOnKey(candidate.target.kind, candidate.target.id) : "";

  const groups: { empty: string; rows: Row[]; title: string }[] = [
    {
      title: "Users",
      empty: WorkspaceBillingAddOnEmptyLabels.users,
      rows: users.map((user) => ({
        name: user.name,
        detail: `${user.email} · ${user.role}`,
        isScheduled: user.cancelAtPeriodEnd,
        target: { kind: "user", id: user.userId },
      })),
    },
    {
      title: "Branches & Satellites",
      empty: WorkspaceBillingAddOnEmptyLabels.units,
      rows: units.map((unit) => ({
        name: unit.name,
        detail: WorkspaceBillingAddOnUnitTypeLabels[unit.type],
        isScheduled: unit.cancelAtPeriodEnd,
        canCancel: unit.type !== "HEAD_OFFICE",
        target: { kind: "unit", id: unit.unitId },
      })),
    },
    {
      title: "Modules",
      empty: WorkspaceBillingAddOnEmptyLabels.modules,
      rows: modules.map((module) => ({
        name: module.name,
        detail: `₱${formatWorkspaceBillingExactAmount(module.billingAmount)}`,
        isScheduled: module.cancelAtPeriodEnd,
        target: { kind: "module", id: module.grantId },
      })),
    },
  ];

  async function handleConfirmCancel() {
    if (!candidate) {
      return;
    }

    await onCancel(candidate.target, candidate.name);
    setCandidate(null);
  }

  return (
    <section className="min-w-0 rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/[0.04] sm:p-5">
      <div className="border-b border-darknavy/10 pb-4">
        <SectionTitle icon={PackagePlus} title="Add-ons" />
        <p className="mt-1 text-xs text-darknavy/55">
          {isReadOnly
            ? WorkspaceBillingAddOnAllEndNote
            : "Cancelled add-ons stay active until the end of the billing cycle and are left off the next renewal."}
        </p>
      </div>

      <div className="mt-4 grid gap-5">
        {groups.map((group) => (
          <div key={group.title}>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-darknavy/45">{group.title}</h3>
            {group.rows.length === 0 ? (
              <p className="mt-2 text-xs text-darknavy/55">{group.empty}</p>
            ) : (
              <ul className="mt-2 divide-y divide-darknavy/10 rounded-lg border border-darknavy/10">
                {group.rows.map((row) => {
                  const key = getWorkspaceBillingAddOnKey(row.target.kind, row.target.id);
                  const isPending = pendingKeys.has(key);

                  return (
                    <li key={key} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-darknavy">{row.name}</p>
                        <p className="break-words text-xs text-darknavy/55">{row.detail}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {row.isScheduled ? (
                          <span className="inline-flex rounded-md bg-coralpink/15 px-2 py-0.5 text-xs font-semibold text-coralpink">
                            {endDate ? `Ends ${endDate}` : "Ends at renewal"}
                          </span>
                        ) : null}
                        {isReadOnly ? null : row.isScheduled ? (
                          <RowButton disabled={isPending} onClick={() => void onUndo(row.target, row.name)}>
                            Undo
                          </RowButton>
                        ) : row.canCancel === false ? null : (
                          <RowButton
                            danger
                            disabled={isPending}
                            onClick={() => setCandidate({ name: row.name, target: row.target })}
                          >
                            Cancel
                          </RowButton>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </div>

      <AppDialog
        isOpen={candidate !== null}
        isPending={pendingKeys.has(candidateKey)}
        title={`Cancel ${candidate?.name ?? "add-on"}?`}
        description={buildWorkspaceBillingAddOnCancelDescription(candidate?.name ?? "", endDate)}
        confirmLabel="Yes, Cancel Add-on"
        onCancel={() => setCandidate(null)}
        onConfirm={() => void handleConfirmCancel()}
      />
    </section>
  );
}

function RowButton({
  children,
  danger = false,
  disabled,
  onClick,
}: {
  children: ReactNode;
  danger?: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={
        danger
          ? "inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-coralpink/30 bg-white px-3 text-xs font-semibold text-coralpink shadow-sm transition hover:bg-coralpink/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coralpink/15 disabled:cursor-not-allowed disabled:opacity-50"
          : "inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-darknavy/10 bg-white px-3 text-xs font-semibold text-darknavy shadow-sm transition hover:border-skyblue hover:bg-skyblue/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/20 disabled:cursor-not-allowed disabled:opacity-50"
      }
    >
      {children}
    </button>
  );
}
