"use client";

import {
  FundClassificationLabels,
  FundOpeningActionTitles,
  FundOpeningCheckLimitation,
  FundOpeningSourceLabels,
  FundOpeningStatusLabels,
  FundOpeningActionIconTones,
} from "@gr8books/frontend/products/books/constants/financial-setup/funds/FundsConstants";
import { useFundOpening } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundOpening";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { FormField, ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleFileAttachmentFields } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleFileAttachmentFields";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

const dateTime = (value?: string | null) => formatDateTime(value ?? undefined, { emptyValue: "", locale: "en-US" });

function FundOpeningSection({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-lg border border-darknavy/10 text-darknavy">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/10 px-4 py-3">
        <div className="grid gap-0.5">
          <h3 className="text-sm font-semibold">{title}</h3>
          {description && <p className="text-xs text-darknavy/60">{description}</p>}
        </div>
        {actions}
      </header>
      <div className="grid gap-4 p-4">{children}</div>
    </section>
  );
}

export function FundOpeningPanel({ fund, canUpdate, onChanged }: { fund: Fund; canUpdate: boolean; onChanged: () => void }) {
  const state = useFundOpening(fund, canUpdate, onChanged);
  const { opening, draft, totals, isEditable } = state;
  const money = (centavos: number) => formatCurrency(centavos / 100, fund.currencyCode);
  const voucherLabel = fund.classification === "PETTY_CASH" ? "PCV" : "RF";
  const isBalanced = totals.difference === 0 && totals.authorized > 0;
  const isApprovedCancel = state.pendingAction === "cancel" && opening?.status === "APPROVED";

  if (state.isLoading) return <p className="text-sm text-darknavy/60">Loading fund setup...</p>;
  if (state.isError)
    return (
      <p role="alert" className="text-sm text-coralpink">
        Could not load the fund setup.{" "}
        <button type="button" className="underline" onClick={state.retry}>
          Retry
        </button>
      </p>
    );

  const descriptions: Record<string, string> = {
    submit: `Submit the opening of ${fund.fundName}. If no approval rule applies it is approved at once and the fund becomes active with ${money(totals.cash)} cash and ${money(totals.outstanding)} outstanding vouchers. No payment or journal is created.`,
    recall: "The opening returns to draft so it can be corrected.",
    cancel:
      opening?.status === "APPROVED"
        ? `The opening effects are removed and ${fund.fundName} returns to Pending. This is allowed only before any later fund activity. History is kept.`
        : "The opening will be cancelled. History is kept.",
    approve: `${fund.fundName} becomes active at the opening cutoff. Its historical vouchers become replenishable without another cash release.`,
    disapprove: "The opening will be disapproved. A corrected opening can be prepared afterwards.",
  };

  return (
    <div className="grid min-w-0 gap-5">
      {fund.status === "PENDING" && !opening && (
        <div className="rounded-lg border border-darknavy/10 p-4 text-sm text-darknavy">
          <p className="font-semibold">Choose how to set up this fund</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-darknavy/80">
            <li>
              <span className="font-medium">New Fund:</span> use Give Funds above (or a Cash or Disbursement Voucher with Copy From → Fund,
              purpose Establishment) once the Authorized Fund Amount is approved. The fund becomes active once the custodian receives the
              money.
            </li>
            <li>
              <span className="font-medium">Existing Fund:</span> the fund already operated before setup. Record its opening position below
              and submit it for approval.
            </li>
          </ul>
        </div>
      )}

      {opening && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-darknavy">
          <span className="font-semibold">Opening {opening.transactionNo}</span>
          <ModuleStatusBadge status={FundOpeningStatusLabels[opening.status] ?? opening.status} />
          {opening.approvedAt && <span className="text-darknavy/70">Approved {dateTime(opening.approvedAt)}</span>}
          {opening.cancelledAt && (
            <span className="text-darknavy/70">
              Cancelled {dateTime(opening.cancelledAt)}
              {opening.cancelReason ? ` · ${opening.cancelReason}` : ""}
            </span>
          )}
          {opening.status === "FOR_APPROVAL" && (
            <span className="text-darknavy/70">Awaiting {state.currentApproverName ?? "approval"}</span>
          )}
        </div>
      )}

      {(isEditable || opening) && (
        <>
          <FundOpeningSection title="Opening Position" description="Cutoff, allocation and cash counted when the fund is taken over.">
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label="Opening Cutoff (Asia/Manila)" required={isEditable}>
                <input
                  type="datetime-local"
                  className={ModuleInputDefaultClassName}
                  value={draft.openingCutoffAt}
                  readOnly={!isEditable}
                  onChange={(event) => state.updateDraft({ openingCutoffAt: event.target.value })}
                />
              </FormField>
              <FormField label="Authorized Allocation" required={isEditable}>
                <MoneyNumberField
                  className={ModuleInputDefaultClassName}
                  value={draft.authorizedAmount}
                  readOnly={!isEditable}
                  onValueChange={(authorizedAmount) => state.updateDraft({ authorizedAmount })}
                />
              </FormField>
              <FormField label="Actual Cash on Hand" required={isEditable}>
                <MoneyNumberField
                  className={ModuleInputDefaultClassName}
                  showZero
                  value={draft.cashAmount}
                  readOnly={!isEditable}
                  onValueChange={(cashAmount) => state.updateDraft({ cashAmount })}
                />
              </FormField>
            </div>
          </FundOpeningSection>

          <FundOpeningSection
            title="Outstanding Historical Vouchers"
            description="Vouchers paid from the fund before the cutoff and not yet replenished."
            actions={
              isEditable && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-64">
                    <AppAdvancedDropdown
                      value=""
                      placeholder={`Add an app ${voucherLabel}`}
                      options={state.candidates.map((candidate) => ({
                        value: candidate.id,
                        name: `${candidate.voucherNo} · ${candidate.partyName} · ${formatCurrency(candidate.amount, fund.currencyCode)}`,
                      }))}
                      emptyMessage={
                        state.isLoadingCandidates ? "Loading..." : `No released ${voucherLabel} without a fund and replenishment.`
                      }
                      onChange={(value) => {
                        const candidate = state.candidates.find((item) => item.id === String(value ?? ""));
                        if (candidate) state.addAppItem(candidate);
                      }}
                    />
                  </div>
                  <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={state.addExternalItem}>
                    Add Historical Voucher
                  </button>
                </div>
              )
            }
          >
            {draft.items.length === 0 && (
              <p className="text-sm text-darknavy/60">No outstanding vouchers: the whole allocation is cash on hand.</p>
            )}
            {draft.items.map((item, index) => {
              const isExternal = item.sourceType === "EXTERNAL";
              const readOnly = !isEditable || !isExternal;
              return (
                <div key={item.key} className="grid gap-4 rounded-lg border border-darknavy/10 p-4">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-darknavy">
                      {index + 1}. {FundOpeningSourceLabels[item.sourceType]} {item.voucherNo || item.externalReferenceNo}
                    </span>
                    {isEditable && (
                      <button type="button" className="text-sm text-coralpink underline" onClick={() => state.removeItem(item.key)}>
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {isExternal && (
                      <FormField label="Historical Voucher No." required={!readOnly}>
                        <input
                          className={ModuleInputDefaultClassName}
                          maxLength={80}
                          value={item.externalReferenceNo}
                          readOnly={readOnly}
                          onChange={(event) => state.updateItem(item.key, { externalReferenceNo: event.target.value })}
                        />
                      </FormField>
                    )}
                    <FormField label="Voucher Date" required={!readOnly}>
                      <input
                        type="date"
                        className={ModuleInputDefaultClassName}
                        value={item.voucherDate}
                        readOnly={readOnly}
                        onChange={(event) => state.updateItem(item.key, { voucherDate: event.target.value })}
                      />
                    </FormField>
                    <FormField label="Supplier / Payee" required={!readOnly}>
                      <input
                        className={ModuleInputDefaultClassName}
                        maxLength={255}
                        value={item.supplierName}
                        readOnly={readOnly}
                        onChange={(event) => state.updateItem(item.key, { supplierName: event.target.value })}
                      />
                    </FormField>
                    <FormField label="Remaining to Replenish" required={isEditable}>
                      <MoneyNumberField
                        className={ModuleInputDefaultClassName}
                        value={item.remainingAmount}
                        readOnly={readOnly}
                        onValueChange={(remainingAmount) => state.updateItem(item.key, { remainingAmount })}
                      />
                    </FormField>
                    {isExternal && (
                      <>
                        <FormField label="Gross Amount">
                          <MoneyNumberField
                            className={ModuleInputDefaultClassName}
                            showZero
                            value={item.grossAmount}
                            readOnly={readOnly}
                            onValueChange={(grossAmount) => state.updateItem(item.key, { grossAmount })}
                          />
                        </FormField>
                        <FormField label="Value Added Tax (booked)">
                          <MoneyNumberField
                            className={ModuleInputDefaultClassName}
                            showZero
                            value={item.vatAmount}
                            readOnly={readOnly}
                            onValueChange={(vatAmount) => state.updateItem(item.key, { vatAmount })}
                          />
                        </FormField>
                        <FormField label="Less: Expanded Withholding Tax (booked)">
                          <MoneyNumberField
                            className={ModuleInputDefaultClassName}
                            showZero
                            value={item.atcAmount}
                            readOnly={readOnly}
                            onValueChange={(atcAmount) => state.updateItem(item.key, { atcAmount })}
                          />
                        </FormField>
                        <FormField label="Net Paid Amount">
                          <MoneyNumberField
                            className={ModuleInputDefaultClassName}
                            showZero
                            value={item.netPayableAmount}
                            readOnly={readOnly}
                            onValueChange={(netPayableAmount) => state.updateItem(item.key, { netPayableAmount })}
                          />
                        </FormField>
                      </>
                    )}
                  </div>
                  {isExternal && (
                    <>
                      <FormField label="Description">
                        <input
                          className={ModuleInputDefaultClassName}
                          maxLength={500}
                          value={item.description}
                          readOnly={readOnly}
                          onChange={(event) => state.updateItem(item.key, { description: event.target.value })}
                        />
                      </FormField>
                      <ModuleFileAttachmentFields
                        attachments={item.attachments}
                        inputId={`fund-opening-item-${item.key}`}
                        inputName={`fund-opening-item-${item.key}`}
                        isReadonly={readOnly}
                        title="Evidence *"
                        description="Attach the historical voucher and its receipts. The expense and taxes are already booked and are not posted again."
                        onAttachmentsChange={(attachments) => state.updateItem(item.key, { attachments })}
                      />
                    </>
                  )}
                </div>
              );
            })}
          </FundOpeningSection>

          <FundOpeningSection title="Reconciliation" description="Cash plus outstanding vouchers must equal the allocation.">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {[
                ["Actual Cash on Hand", totals.cash],
                ["Outstanding Vouchers", totals.outstanding],
                ["Total Accounted For", totals.accounted],
                ["Authorized Allocation", totals.authorized],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex justify-between gap-3">
                  <dt className="text-darknavy/70">{label}</dt>
                  <dd className="font-medium tabular-nums">{money(Number(value))}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-3 sm:col-span-2">
                <dt className="text-darknavy/70">Difference</dt>
                <dd className={`font-semibold tabular-nums ${isBalanced ? "text-darknavy" : "text-coralpink"}`}>
                  {isBalanced ? "Balanced" : money(totals.difference)}
                </dd>
              </div>
            </dl>
            <p className="text-xs text-darknavy/60">
              {FundClassificationLabels[fund.classification]}: cash plus outstanding vouchers must equal the allocation exactly before
              submission. {FundOpeningCheckLimitation}
            </p>
          </FundOpeningSection>

          <FundOpeningSection title="Remarks and Attachments">
            <FormField label="Remarks">
              <AppLimitedTextarea
                value={draft.remarks}
                maxLength={500}
                readOnly={!isEditable}
                onChange={(event) => state.updateDraft({ remarks: event.target.value })}
              />
            </FormField>
            <ModuleFileAttachmentFields
              attachments={draft.attachments}
              inputId={`fund-opening-${fund.id}`}
              inputName={`fund-opening-${fund.id}`}
              isReadonly={!isEditable}
              title="Opening Attachments"
              description="Cash count, authorization and other support for the opening position."
              onAttachmentsChange={(attachments) => state.updateDraft({ attachments })}
            />
          </FundOpeningSection>
        </>
      )}

      {fund.status === "PENDING" && !isEditable && !opening && (
        <p className="text-sm text-darknavy/60">An establishment payment is already in progress, or you cannot set up this fund.</p>
      )}

      <div className="flex flex-wrap gap-3">
        {isEditable && (
          <>
            <button
              type="button"
              disabled={state.isPending}
              className={moduleHeaderActionClassNames.secondary}
              onClick={() => state.save(false)}
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={state.isPending}
              className={moduleHeaderActionClassNames.primary}
              onClick={() => state.save(true)}
            >
              Submit Opening
            </button>
          </>
        )}
        {state.canRecall && (
          <button
            type="button"
            disabled={state.isPending}
            className={moduleHeaderActionClassNames.secondary}
            onClick={() => state.requestAction("recall")}
          >
            Recall
          </button>
        )}
        {state.canDecideApproval && (
          <>
            <button
              type="button"
              disabled={state.isPending}
              className={moduleHeaderActionClassNames.primary}
              onClick={() => state.requestAction("approve")}
            >
              Approve
            </button>
            <button
              type="button"
              disabled={state.isPending}
              className={moduleHeaderActionClassNames.secondary}
              onClick={() => state.requestAction("disapprove")}
            >
              Disapprove
            </button>
          </>
        )}
        {state.canCancel && (
          <button
            type="button"
            disabled={state.isPending}
            className={moduleHeaderActionClassNames.secondary}
            onClick={() => state.requestAction("cancel")}
          >
            Cancel Opening
          </button>
        )}
      </div>

      <AppDialog
        isOpen={state.pendingAction !== null}
        iconTone={state.pendingAction ? FundOpeningActionIconTones[state.pendingAction] : undefined}
        title={state.pendingAction ? FundOpeningActionTitles[state.pendingAction] : ""}
        description={state.pendingAction ? descriptions[state.pendingAction] : ""}
        confirmLabel="Confirm"
        tone={state.pendingAction === "cancel" || state.pendingAction === "disapprove" ? "warning" : "default"}
        isPending={state.isPending}
        maxWidthClassName="max-w-lg"
        onCancel={() => {
          if (!state.isPending) state.setPendingAction(null);
        }}
        onConfirm={state.confirmPendingAction}
        content={
          state.pendingAction === "cancel" || state.pendingAction === "approve" || state.pendingAction === "disapprove" ? (
            <div className="grid gap-3 text-left">
              <FormField label={state.pendingAction === "cancel" ? "Reason" : "Remarks"} required={isApprovedCancel}>
                <AppLimitedTextarea value={state.reason} maxLength={500} onChange={(event) => state.setReason(event.target.value)} />
              </FormField>
            </div>
          ) : undefined
        }
      />
    </div>
  );
}
