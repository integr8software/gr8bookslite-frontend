"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CreditCard,
  Download,
  GitBranch,
  ReceiptText,
  RotateCw,
  Unlink,
} from "lucide-react";
import Link from "next/link";
import { WorkspaceBillingSubscriptionHref } from "@gr8books/frontend/platform/constants/workspace/billing-and-subscription/WorkspaceBillingSubscriptionConstants";
import { InitialBillingPaymentFormValues } from "@gr8books/frontend/platform/data/billing/BillingFormData";
import {
  type BillingMode,
  type BillingPaymentFormErrors,
  type BillingPaymentFormValues,
} from "@gr8books/frontend/platform/types/billing/BillingTypes";
import {
  formatWorkspaceBillingCurrency,
  formatWorkspaceBillingDate,
  formatWorkspaceBillingExactAmount,
  formatWorkspaceBillingRecordCategory,
} from "@gr8books/frontend/platform/data/workspace/billing-and-subscription/WorkspaceBillingSubscriptionData";
import { useWorkspaceBillingSubscriptionPage } from "@gr8books/frontend/platform/hooks/workspace/billing-and-subscription/useWorkspaceBillingSubscriptionPage";
import type {
  WorkspaceBillingCompanyAccount,
  WorkspaceBillingCompanyTab,
  WorkspaceBillingInvoiceRecord,
  WorkspaceBillingPaymentMethodRecord,
  WorkspaceBillingPaymentRecord,
  WorkspaceBillingRecordStatus,
} from "@gr8books/frontend/platform/types/workspace/billing-and-subscription/WorkspaceBillingSubscriptionTypes";
import { WorkspaceBillingRefundDialog } from "@gr8books/frontend/platform/ui/workspace/billing-and-subscription/WorkspaceBillingRefundDialog";
import { BillingMethodSelector } from "@gr8books/frontend/platform/ui/billing/BillingMethodSelector";
import type { CreateBillingRefundDtoReason } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import {
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import {
  BillingPaymentCardForm,
  EmptyTableRow,
  InfoLine,
  NewPayMongoCardPaymentMethodId,
  PriceLine,
  SectionTitle,
  getAddOnAmount,
  getCompanyStatusClassName,
} from "@gr8books/frontend/platform/ui/workspace/billing-and-subscription/WorkspaceBillingSubscriptionParts";
import { validateBillingPaymentForm } from "@gr8books/frontend/platform/validations/billing/BillingValidation";

const AutoBillingMode = "AUTO";
const ManualBillingMode = "MANUAL";
const AllTransactionStatusFilter = "all";
const TransactionStatusOptions = ["PAID", "OPEN", "PENDING", "FAILED", "CANCELED", "REFUNDED"] as const;

type WorkspaceBillingStatusFilterValue = WorkspaceBillingRecordStatus | typeof AllTransactionStatusFilter;

export function WorkspaceBillingSubscriptionCompanyPage({ companyId }: { companyId: string }) {
  const page = useWorkspaceBillingSubscriptionPage();
  const account = page.accounts.find((current) => current.id === companyId);
  const selectedPaymentMethod = account
    ? (page.paymentMethods.find((method) => method.id === page.getSelectedPaymentMethodId(account.id)) ?? account.paymentMethod ?? undefined)
    : undefined;

  if (!account) {
    return (
      <section className="grid min-w-0 gap-5">
        <ModuleHeader
          variant="card"
          titleAs="h1"
          eyebrow="Workspace billing"
          title="Company billing not found"
          description="The selected company billing record does not exist in the current workspace data."
          actions={
            <Link
              href={WorkspaceBillingSubscriptionHref}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-darknavy/10 px-3 text-sm font-semibold text-darknavy"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <section className="grid min-w-0 gap-5">
      <ModuleHeader
        variant="card"
        titleAs="h1"
        eyebrow="Billing & Subscription"
        title={account.name}
        description={`${account.planName} billing, invoices, payments, subscription settings, and usage.`}
        actions={
          <Link
            href={WorkspaceBillingSubscriptionHref}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-darknavy/10 px-3 text-sm font-semibold text-darknavy"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        }
      />
      <ExpandedCompanyBilling
        account={account}
        activeTab={page.getActiveCompanyTab(account.id)}
        canRefund={page.canRefund}
        invoices={page.getFilteredInvoices(account.id)}
        isCancelled={page.isCompanyCancelled(account.id)}
        paymentMethods={page.paymentMethods}
        selectedBillingMode={page.getSelectedBillingMode(account.id)}
        selectedPaymentMethod={selectedPaymentMethod}
        payments={page.getFilteredPayments(account.id)}
        onCancelSubscription={() => page.cancelSubscription(account.id)}
        onCancelUnitAddOn={(unitId) => page.cancelUnitAddOn(account.id, unitId)}
        onCancelUserAddOn={(userId) => page.cancelUserAddOn(account.id, userId)}
        onRefundPayment={(paymentId, input) => page.refundPayment(account.id, paymentId, input)}
        onPayNow={(options) => page.payCompany(account.id, options)}
        onPayAddOns={() => page.payCompanyAddOns(account.id)}
        onReactivateSubscription={() => page.reactivateSubscription(account.id)}
        onRenewSubscription={(options) => page.renewSubscription(account.id, options)}
        onSaveBillingMethod={page.saveCompanyBillingMethod}
        onSelectInvoice={page.setSelectedInvoice}
        onTabChange={(tab) => page.updateActiveCompanyTab(account.id, tab)}
        onTransactionQueryChange={(query) => page.updateTransactionQuery(account.id, query)}
        onTransactionStatusFilterChange={(status) => page.updateTransactionStatusFilter(account.id, status)}
        onUnlinkPaymentMethod={() => page.unlinkCompanyPaymentMethod(account.id)}
        outstandingAmount={page.getWorkspaceBillingOutstandingAmount(account.id)}
        transactionQuery={page.getTransactionQuery(account.id)}
        transactionStatusFilter={page.getTransactionStatusFilter(account.id)}
      />
      <InvoiceDetailDrawer invoice={page.selectedInvoice} onClose={() => page.setSelectedInvoice(null)} companyName={account.name} />
    </section>
  );
}

type PaymentExecutionOptions = {
  billingMode?: BillingMode;
  paymentMethodId?: string;
  newCardValues?: BillingPaymentFormValues;
};

type WorkspaceBillingRefundInput = { amount: number; reason: CreateBillingRefundDtoReason; notes?: string };

type ExpandedCompanyBillingProps = {
  activeTab: WorkspaceBillingCompanyTab;
  account: WorkspaceBillingCompanyAccount;
  canRefund: boolean;
  invoices: WorkspaceBillingInvoiceRecord[];
  isCancelled: boolean;
  payments: WorkspaceBillingPaymentRecord[];
  paymentMethods: WorkspaceBillingPaymentMethodRecord[];
  selectedBillingMode: BillingMode;
  selectedPaymentMethod?: WorkspaceBillingPaymentMethodRecord;
  onCancelSubscription: () => Promise<void> | void;
  onCancelUnitAddOn: (unitId: string) => Promise<void>;
  onCancelUserAddOn: (userId: string) => Promise<void>;
  onRefundPayment: (paymentId: string, input: WorkspaceBillingRefundInput) => Promise<void>;
  onPayNow: (options?: PaymentExecutionOptions) => Promise<void> | void;
  onPayAddOns: () => Promise<void> | void;
  onReactivateSubscription: () => Promise<void> | void;
  onRenewSubscription: (options?: PaymentExecutionOptions) => Promise<void> | void;
  onSaveBillingMethod: (payload: {
    companyId: string;
    billingMode: BillingMode;
    paymentMethodId?: string;
    newCardValues?: BillingPaymentFormValues;
  }) => Promise<void>;
  onSelectInvoice: (invoice: WorkspaceBillingInvoiceRecord) => void;
  onTabChange: (tab: WorkspaceBillingCompanyTab) => void;
  onTransactionQueryChange: (query: string) => void;
  onTransactionStatusFilterChange: (status: WorkspaceBillingStatusFilterValue) => void;
  onUnlinkPaymentMethod: () => Promise<void> | void;
  outstandingAmount: number;
  transactionQuery: string;
  transactionStatusFilter: WorkspaceBillingStatusFilterValue;
};

export function ExpandedCompanyBilling({
  activeTab,
  account,
  canRefund,
  invoices,
  isCancelled,
  payments,
  paymentMethods,
  selectedBillingMode,
  selectedPaymentMethod,
  onCancelSubscription,
  onCancelUnitAddOn,
  onCancelUserAddOn,
  onRefundPayment,
  onPayNow,
  onPayAddOns,
  onReactivateSubscription,
  onRenewSubscription,
  onSaveBillingMethod,
  onSelectInvoice,
  onTabChange,
  onTransactionQueryChange,
  onTransactionStatusFilterChange,
  onUnlinkPaymentMethod,
  outstandingAmount,
  transactionQuery,
  transactionStatusFilter,
}: ExpandedCompanyBillingProps) {
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "invoices", label: "Invoices", badge: invoices.length },
    { id: "payments", label: "Payments", badge: payments.length },
    { id: "subscription", label: "Subscription" },
  ] as const;

  return (
    <div className="grid min-w-0 gap-4">
      <div className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white p-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-darknavy">{account.name}</p>
            <p className="break-words text-xs text-darknavy/55">
              {account.planName} · {selectedBillingMode} ·{" "}
              {selectedBillingMode === AutoBillingMode && selectedPaymentMethod
                ? `${selectedPaymentMethod.brand} ending ${selectedPaymentMethod.last4}`
                : (account.lastPaymentMethodDisplay ?? "No saved payment method")}
            </p>
          </div>
          {outstandingAmount > 0 ? (
            <ModuleStatusBadge status={`${formatWorkspaceBillingCurrency(outstandingAmount)} open`} />
          ) : (
            <ModuleStatusBadge status="No outstanding balance" />
          )}
        </div>
        <ModuleTabs activeTab={activeTab} ariaLabel={`${account.name} billing sections`} onTabChange={onTabChange} tabs={tabs} />
      </div>

      {activeTab === "overview" ? (
        <CompanyOverviewTab
          account={account}
          onCancelUnitAddOn={onCancelUnitAddOn}
          onCancelUserAddOn={onCancelUserAddOn}
          onPayAddOns={() => void onPayAddOns()}
          outstandingAmount={outstandingAmount}
          selectedBillingMode={selectedBillingMode}
          selectedPaymentMethod={selectedPaymentMethod}
        />
      ) : null}
      {activeTab === "invoices" ? (
        <CompanyInvoicesTab
          invoices={invoices}
          onSelectInvoice={onSelectInvoice}
          query={transactionQuery}
          statusFilter={transactionStatusFilter}
          onQueryChange={onTransactionQueryChange}
          onStatusFilterChange={onTransactionStatusFilterChange}
        />
      ) : null}
      {activeTab === "payments" ? (
        <CompanyPaymentsTab
          canRefund={canRefund}
          onRefundPayment={onRefundPayment}
          payments={payments}
          query={transactionQuery}
          statusFilter={transactionStatusFilter}
          onQueryChange={onTransactionQueryChange}
          onStatusFilterChange={onTransactionStatusFilterChange}
        />
      ) : null}
      {activeTab === "subscription" ? (
        <CompanySubscriptionTab
          account={account}
          isCancelled={isCancelled}
          paymentMethods={paymentMethods}
          selectedBillingMode={selectedBillingMode}
          selectedPaymentMethod={selectedPaymentMethod}
          onCancelSubscription={onCancelSubscription}
          onPayNow={onPayNow}
          onReactivateSubscription={onReactivateSubscription}
          onRenewSubscription={onRenewSubscription}
          onSaveBillingMethod={onSaveBillingMethod}
          onUnlinkPaymentMethod={onUnlinkPaymentMethod}
        />
      ) : null}
    </div>
  );
}

export function CompanyOverviewTab({
  account,
  onCancelUnitAddOn,
  onCancelUserAddOn,
  onPayAddOns,
  outstandingAmount,
  selectedBillingMode,
  selectedPaymentMethod,
}: {
  account: WorkspaceBillingCompanyAccount;
  onCancelUnitAddOn: (unitId: string) => Promise<void>;
  onCancelUserAddOn: (userId: string) => Promise<void>;
  onPayAddOns: () => void;
  outstandingAmount: number;
  selectedBillingMode: BillingMode;
  selectedPaymentMethod?: WorkspaceBillingPaymentMethodRecord;
}) {
  const [addOnToCancel, setAddOnToCancel] = useState<{ kind: "unit" | "user"; id: string; name: string } | null>(null);
  const adminCount = account.members.filter((member) => member.role === "ADMIN").length;

  async function handleConfirmCancelAddOn() {
    if (!addOnToCancel) return;
    try {
      await (addOnToCancel.kind === "unit" ? onCancelUnitAddOn(addOnToCancel.id) : onCancelUserAddOn(addOnToCancel.id));
      setAddOnToCancel(null);
    } catch (error) {
      // Keep the dialog open so the person can read the reason and retry or dismiss.
      toast.error(getApiErrorMessage(error, "Could not cancel the add-on. Try again."));
    }
  }

  const statusDotClassName =
    account.status === "Active"
      ? "bg-emerald-500"
      : account.status === "Trialing"
        ? "bg-skyblue"
        : account.status === "Past Due" || account.status === "Unpaid"
          ? "bg-coralpink"
          : "bg-darknavy/40";

  const outstandingClassName = outstandingAmount > 0 ? "text-amber-600" : "text-darknavy";

  return (
    <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,0.75fr)]">
      {/* Current Bill */}
      <section className="relative min-w-0 overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm shadow-darknavy/[0.04]">
        <div className="px-5 pb-3 pt-5">
          <SectionTitle icon={ReceiptText} title="Current Bill" />
          <p className="mt-4 text-3xl font-bold tracking-tight text-darknavy">
            {formatWorkspaceBillingCurrency(account.totalDue)}
          </p>
          <p className="mt-1 text-xs font-medium text-darknavy/40">{account.billingCycle} · {account.planName}</p>
        </div>
        <dl className="divide-y divide-darknavy/8 border-t border-darknavy/8 px-5 text-sm">
          <PriceLine
            label="Base Plan"
            value={account.baseAmount}
            comparison={
              account.planPrice.discountAmount > 0
                ? {
                    discountPercent: account.planPrice.discountPercent,
                    regularValue: account.planPrice.listAmount,
                  }
                : undefined
            }
            tooltip={account.planPrice.tooltip}
          />
          <PriceLine label="Branches" value={getAddOnAmount(account, "branch")} />
          {account.addOns.some((addOn) => addOn.key === "satellite") ? (
            <PriceLine label="Satellites" value={getAddOnAmount(account, "satellite")} />
          ) : null}
          <PriceLine label="Users" value={getAddOnAmount(account, "user")} />
          {account.moduleAddOns.map((addOn) => (
            <PriceLine key={addOn.addOnId} label={addOn.name} value={addOn.billingAmount} />
          ))}
          {account.discountAmount > 0 ? (
            <PriceLine label="Discount" value={-account.discountAmount} tone="discount" />
          ) : null}
          <PriceLine label="Total" value={account.totalDue} tone="strong" />
        </dl>
        {account.openAddOnDue > 0 ? (
          <div className="flex items-center justify-between gap-3 border-t border-darknavy/8 bg-amber-50 px-5 py-3 text-sm">
            <p className="font-medium text-darknavy/70">
              Add-on charges from the last renewal are unpaid:{" "}
              <span className="font-semibold text-darknavy">{formatWorkspaceBillingCurrency(account.openAddOnDue)}</span>
            </p>
            <button
              type="button"
              onClick={onPayAddOns}
              className="shrink-0 rounded-lg bg-coralpink px-3 py-1.5 text-xs font-semibold text-white hover:bg-coralpink/90"
            >
              Pay add-ons
            </button>
          </div>
        ) : null}
        <div className="h-1 bg-gradient-to-r from-skyblue to-skyblue/50" />
      </section>

      {/* Billing Status */}
      <section className="min-w-0 overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm shadow-darknavy/[0.04]">
        <div className="p-5">
          <SectionTitle icon={CalendarClock} title="Billing Status" />
          <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 sm:gap-y-5">
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-darknavy/40">Plan</p>
              <p className="mt-1 text-sm font-semibold text-darknavy">{account.planName}</p>
            </div>
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-darknavy/40">Status</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-darknavy">
                <span className={joinClasses("inline-block h-2 w-2 rounded-full", statusDotClassName)} />
                {account.status}
              </p>
            </div>
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-darknavy/40">Subscription Start</p>
              <p className="mt-1 text-sm font-semibold text-darknavy">{formatWorkspaceBillingDate(account.subscriptionStartDate)}</p>
            </div>
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-darknavy/40">Subscription End</p>
              <p className="mt-1 text-sm font-semibold text-darknavy">{formatWorkspaceBillingDate(account.subscriptionEndDate)}</p>
            </div>

            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-darknavy/40">Billing Mode</p>
              <div className="mt-1">
                <span className="inline-flex rounded-md bg-offwhite px-2 py-0.5 text-xs font-semibold text-darknavy/70 ring-1 ring-darknavy/10">
                  {selectedBillingMode === AutoBillingMode ? "Auto renewal" : "Manual payment"}
                </span>
              </div>
            </div>
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-darknavy/40">Payment Method</p>
              <p className="mt-1 text-sm font-semibold text-darknavy">
                {selectedBillingMode === AutoBillingMode && selectedPaymentMethod
                  ? `${selectedPaymentMethod.brand} •••• •••• •••• ${selectedPaymentMethod.last4}`
                  : (account.lastPaymentMethodDisplay ?? "Hosted checkout")}
              </p>
            </div>
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-darknavy/40">Outstanding</p>
              <p className={joinClasses("mt-1 text-sm font-semibold", outstandingClassName)}>
                {formatWorkspaceBillingCurrency(outstandingAmount)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Usage */}
      <section className="min-w-0 overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm shadow-darknavy/[0.04]">
        <div className="p-5">
          <SectionTitle icon={GitBranch} title="Usage" />
          <div className="mt-4 grid gap-5">
            <OverviewUsageMetric label="Branches" value={account.branchCount} maxVisual={20} />
            <OverviewUsageMetric label="Users" value={account.userCount} maxVisual={50} />
          </div>
        </div>
      </section>

      {/* Billable add-ons */}
      <section className="min-w-0 overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm shadow-darknavy/[0.04] lg:col-span-3">
        <div className="p-5">
          <SectionTitle icon={GitBranch} title="Billable add-ons" />
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <BillableAddOnList
              emptyMessage="No billable branches or satellites."
              title="Branches & Satellites"
              rows={account.billableUnits.map((unit) => ({
                id: unit.id,
                name: unit.name,
                detail: unit.type === "SATELLITE" ? "Satellite" : "Branch",
                canCancel: true,
                onCancel: () => setAddOnToCancel({ kind: "unit", id: unit.id, name: unit.name }),
              }))}
            />
            <BillableAddOnList
              emptyMessage="No billable users."
              title="Users"
              rows={account.members.map((member) => ({
                id: member.userId,
                name: member.name,
                detail: `${member.email} · ${member.role}`,
                // The backend still enforces the last-admin rule; this only hides the dead-end action.
                canCancel: !(member.role === "ADMIN" && adminCount === 1),
                onCancel: () => setAddOnToCancel({ kind: "user", id: member.userId, name: member.name }),
              }))}
            />
          </div>
        </div>
      </section>

      <AppDialog
        isOpen={addOnToCancel !== null}
        tone="danger"
        title={`Deactivate ${addOnToCancel?.name ?? ""}?`}
        description="It stops being billed from the next renewal and loses access immediately. This does not refund any payment; use Payments › Refund for that."
        confirmLabel="Deactivate"
        pendingLabel="Deactivating..."
        onCancel={() => setAddOnToCancel(null)}
        onConfirm={handleConfirmCancelAddOn}
      />
    </div>
  );
}

function BillableAddOnList({
  emptyMessage,
  rows,
  title,
}: {
  emptyMessage: string;
  rows: { id: string; name: string; detail: string; canCancel: boolean; onCancel: () => void }[];
  title: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-darknavy/40">{title}</p>
      <ul className="mt-2 divide-y divide-darknavy/8 rounded-lg border border-darknavy/10">
        {rows.length > 0 ? (
          rows.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
              <div className="min-w-0">
                <p className="truncate font-semibold text-darknavy">{row.name}</p>
                <p className="truncate text-xs text-darknavy/55">{row.detail}</p>
              </div>
              {row.canCancel ? (
                <button
                  type="button"
                  onClick={row.onCancel}
                  aria-label={`Cancel ${row.name}`}
                  className="shrink-0 rounded-md border border-coralpink/30 px-3 py-1 text-xs font-semibold text-coralpink transition hover:bg-coralpink/10"
                >
                  Cancel
                </button>
              ) : null}
            </li>
          ))
        ) : (
          <li className="px-3 py-4 text-center text-sm font-medium text-darknavy/55">{emptyMessage}</li>
        )}
      </ul>
    </div>
  );
}

export function OverviewUsageMetric({ label, maxVisual, value }: { label: string; maxVisual: number; value: number }) {
  const percentage = Math.min((value / maxVisual) * 100, 100);
  return (
    <div>
      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-darknavy/40">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-darknavy">{value}</p>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-darknavy/8">
        <div
          className="h-full rounded-full bg-skyblue transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function CompanyInvoicesTab({
  invoices,
  onQueryChange,
  onSelectInvoice,
  onStatusFilterChange,
  query,
  statusFilter,
}: {
  invoices: WorkspaceBillingInvoiceRecord[];
  onQueryChange: (query: string) => void;
  onSelectInvoice: (invoice: WorkspaceBillingInvoiceRecord) => void;
  onStatusFilterChange: (status: WorkspaceBillingStatusFilterValue) => void;
  query: string;
  statusFilter: WorkspaceBillingStatusFilterValue;
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white">
      <TransactionFilters
        query={query}
        statusFilter={statusFilter}
        onQueryChange={onQueryChange}
        onStatusFilterChange={onStatusFilterChange}
        placeholder="Search invoice, description, or reference"
      />
      <div className="divide-y divide-darknavy/10 md:hidden">
        {invoices.length > 0 ? (
          invoices.map((invoice) => (
            <article key={invoice.id} className="grid gap-3 p-4 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-darknavy">{invoice.invoiceNo}</p>
                  <p className="mt-0.5 text-xs text-darknavy/55">{formatWorkspaceBillingRecordCategory(invoice.category)}</p>
                </div>
                <ModuleStatusBadge status={invoice.status} />
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-darknavy/45">Billing Period</p>
                  <p className="mt-0.5 text-darknavy/75">
                    {formatWorkspaceBillingDate(invoice.billingPeriodStart)} - {formatWorkspaceBillingDate(invoice.billingPeriodEnd)}
                  </p>
                </div>
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-darknavy/45">Issued Date</p>
                  <p className="mt-0.5 text-darknavy/75">{formatWorkspaceBillingDate(invoice.issuedDate)}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-darknavy/8 pt-3">
                <span className="font-semibold text-darknavy">{formatWorkspaceBillingCurrency(invoice.amount)}</span>
                <button
                  type="button"
                  onClick={() => onSelectInvoice(invoice)}
                  className="inline-flex h-8 items-center rounded-md border border-darknavy/10 px-3 text-xs font-semibold text-darknavy transition hover:border-skyblue hover:bg-skyblue/10"
                >
                  View
                </button>
              </div>
            </article>
          ))
        ) : (
          <p className="px-4 py-8 text-center text-sm font-medium text-darknavy/55">No invoices yet.</p>
        )}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[58rem] text-left text-sm">
          <thead className="bg-offwhite text-xs font-bold uppercase tracking-[0.08em] text-darknavy/55">
            <tr>
              <th className="px-4 py-3">Invoice No.</th>
              <th className="px-4 py-3">Billing Period</th>
              <th className="px-4 py-3">Issued Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-darknavy/10">
            {invoices.length > 0 ? (
              invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-skyblue/5">
                  <td className="px-4 py-3 font-semibold text-darknavy">
                    {invoice.invoiceNo}
                    <p className="mt-1 text-xs font-normal text-darknavy/45">{formatWorkspaceBillingRecordCategory(invoice.category)}</p>
                  </td>
                  <td className="px-4 py-3 text-darknavy/65">
                    {formatWorkspaceBillingDate(invoice.billingPeriodStart)} - {formatWorkspaceBillingDate(invoice.billingPeriodEnd)}
                  </td>
                  <td className="px-4 py-3 text-darknavy/65">{formatWorkspaceBillingDate(invoice.issuedDate)}</td>
                  <td className="px-4 py-3">
                    <ModuleStatusBadge status={invoice.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-darknavy">{formatWorkspaceBillingCurrency(invoice.amount)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectInvoice(invoice)}
                      className="rounded-md border border-darknavy/10 px-3 py-1.5 text-xs font-semibold text-darknavy transition hover:border-skyblue hover:bg-skyblue/10"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <EmptyTableRow colSpan={6} message="No invoices yet." />
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function CompanyPaymentsTab({
  canRefund,
  onQueryChange,
  onRefundPayment,
  onStatusFilterChange,
  payments,
  query,
  statusFilter,
}: {
  canRefund: boolean;
  onRefundPayment: (paymentId: string, input: WorkspaceBillingRefundInput) => Promise<void>;
  onQueryChange: (query: string) => void;
  onStatusFilterChange: (status: WorkspaceBillingStatusFilterValue) => void;
  payments: WorkspaceBillingPaymentRecord[];
  query: string;
  statusFilter: WorkspaceBillingStatusFilterValue;
}) {
  const [refundTarget, setRefundTarget] = useState<WorkspaceBillingPaymentRecord | null>(null);
  const [isRefunding, setIsRefunding] = useState(false);

  async function handleRefund(input: WorkspaceBillingRefundInput) {
    if (!refundTarget) return;
    setIsRefunding(true);
    try {
      await onRefundPayment(refundTarget.id, input);
    } finally {
      setIsRefunding(false);
    }
  }

  const refundButton = (payment: WorkspaceBillingPaymentRecord) =>
    canRefund && payment.refundableAmount > 0 ? (
      <button
        type="button"
        onClick={() => setRefundTarget(payment)}
        className="rounded-md border border-coralpink/30 px-3 py-1 text-xs font-semibold text-coralpink transition hover:bg-coralpink/10"
      >
        Refund
      </button>
    ) : null;

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white">
      <TransactionFilters
        query={query}
        statusFilter={statusFilter}
        onQueryChange={onQueryChange}
        onStatusFilterChange={onStatusFilterChange}
        placeholder="Search payment reference, invoice, or method"
      />
      <WorkspaceBillingRefundDialog
        isOpen={refundTarget !== null}
        isPending={isRefunding}
        payment={refundTarget}
        onClose={() => setRefundTarget(null)}
        onSubmit={handleRefund}
      />
      <div className="divide-y divide-darknavy/10 md:hidden">
        {payments.length > 0 ? (
          payments.map((payment) => (
            <article key={payment.id} className="grid gap-3 p-4 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-all font-semibold text-darknavy">{payment.paymentReference}</p>
                  <p className="mt-0.5 text-xs text-darknavy/55">{formatWorkspaceBillingDate(payment.date)}</p>
                </div>
                <ModuleStatusBadge status={payment.status} />
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-darknavy/45">Invoice No.</p>
                  <p className="mt-0.5 text-darknavy/75">{payment.invoiceNo}</p>
                </div>
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-darknavy/45">Payment Method</p>
                  <p className="mt-0.5 break-words text-darknavy/75">{payment.paymentMethodDisplay}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-darknavy/8 pt-3">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-darknavy/45">Amount</span>
                <span className="font-semibold text-darknavy">{formatWorkspaceBillingCurrency(payment.amount)}</span>
              </div>
              {payment.refundedAmount > 0 ? (
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-[0.08em] text-darknavy/45">Refunded</span>
                  <span className="font-semibold text-darknavy">₱{formatWorkspaceBillingExactAmount(payment.refundedAmount)}</span>
                </div>
              ) : null}
              {refundButton(payment) ? <div className="flex justify-end">{refundButton(payment)}</div> : null}
            </article>
          ))
        ) : (
          <p className="px-4 py-8 text-center text-sm font-medium text-darknavy/55">No payments yet.</p>
        )}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[58rem] text-left text-sm">
          <thead className="bg-offwhite text-xs font-bold uppercase tracking-[0.08em] text-darknavy/55">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Payment Reference</th>
              <th className="px-4 py-3">Invoice No.</th>
              <th className="px-4 py-3">Payment Method</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3 text-right">Refunded</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-darknavy/10">
            {payments.length > 0 ? (
              payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-skyblue/5">
                  <td className="px-4 py-3 text-darknavy/65">{formatWorkspaceBillingDate(payment.date)}</td>
                  <td className="px-4 py-3 font-semibold text-darknavy">{payment.paymentReference}</td>
                  <td className="px-4 py-3 text-darknavy/65">{payment.invoiceNo}</td>
                  <td className="px-4 py-3 text-darknavy/65">{payment.paymentMethodDisplay}</td>
                  <td className="px-4 py-3">
                    <ModuleStatusBadge status={payment.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-darknavy">{formatWorkspaceBillingCurrency(payment.amount)}</td>
                  <td className="px-4 py-3 text-right text-darknavy/65">
                    {payment.refundedAmount > 0 ? `₱${formatWorkspaceBillingExactAmount(payment.refundedAmount)}` : ""}
                  </td>
                  <td className="px-4 py-3 text-right">{refundButton(payment)}</td>
                </tr>
              ))
            ) : (
              <EmptyTableRow colSpan={8} message="No payments yet." />
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function CompanySubscriptionTab({
  account,
  isCancelled,
  paymentMethods,
  selectedBillingMode,
  selectedPaymentMethod,
  onCancelSubscription,
  onPayNow,
  onReactivateSubscription,
  onRenewSubscription,
  onSaveBillingMethod,
  onUnlinkPaymentMethod,
}: {
  account: WorkspaceBillingCompanyAccount;
  isCancelled: boolean;
  paymentMethods: WorkspaceBillingPaymentMethodRecord[];
  selectedBillingMode: BillingMode;
  selectedPaymentMethod?: WorkspaceBillingPaymentMethodRecord;
  onCancelSubscription: () => Promise<void> | void;
  onPayNow: (options?: PaymentExecutionOptions) => Promise<void> | void;
  onReactivateSubscription: () => Promise<void> | void;
  onRenewSubscription: (options?: PaymentExecutionOptions) => Promise<void> | void;
  onSaveBillingMethod: (payload: {
    companyId: string;
    billingMode: BillingMode;
    paymentMethodId?: string;
    newCardValues?: BillingPaymentFormValues;
  }) => Promise<void>;
  onUnlinkPaymentMethod: () => Promise<void> | void;
}) {
  const [activeSubView, setActiveSubView] = useState<"summary" | "change-method" | "pay">("summary");
  const [stagedBillingMode, setStagedBillingMode] = useState<BillingMode>(selectedBillingMode);
  const [stagedPaymentMethodId, setStagedPaymentMethodId] = useState<string>(
    selectedPaymentMethod?.id ?? paymentMethods[0]?.id ?? NewPayMongoCardPaymentMethodId,
  );
  const [newCardValues, setNewCardValues] = useState<BillingPaymentFormValues>(InitialBillingPaymentFormValues);
  const [newCardErrors, setNewCardErrors] = useState<BillingPaymentFormErrors>({});
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [isUnlinkDialogOpen, setIsUnlinkDialogOpen] = useState(false);
  const [isRenewDialogOpen, setIsRenewDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRenewing, setIsRenewing] = useState(false);

  const isExpired =
    account.status === "Expired" ||
    account.status === "Past Due" ||
    account.status === "Unpaid" ||
    account.renewalState === "Overdue";
  const isAddingNewCard = stagedBillingMode === AutoBillingMode && stagedPaymentMethodId === NewPayMongoCardPaymentMethodId;
  const activeCard = selectedPaymentMethod ?? account.paymentMethod ?? undefined;
  const selectedSavedCard = paymentMethods.find((m) => m.id === stagedPaymentMethodId);

  function resetStagedSelection() {
    setStagedBillingMode(selectedBillingMode);
    setStagedPaymentMethodId(selectedPaymentMethod?.id ?? paymentMethods[0]?.id ?? NewPayMongoCardPaymentMethodId);
    setNewCardErrors({});
  }

  function handleOpenChangePaymentMethod() {
    resetStagedSelection();
    setActiveSubView("change-method");
  }

  function handleOpenPayFlow() {
    resetStagedSelection();
    setActiveSubView("pay");
  }

  function handleBackToSummary() {
    resetStagedSelection();
    setActiveSubView("summary");
  }

  function handleStagedModeChange(mode: BillingMode) {
    setStagedBillingMode(mode);
  }

  function handlePaymentMethodSelectChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setStagedPaymentMethodId(e.target.value);
    setNewCardErrors({});
  }

  function handleNewCardFieldChange(field: keyof BillingPaymentFormValues, value: string) {
    setNewCardValues((prev) => ({ ...prev, [field]: value }));
    setNewCardErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmitAttempt() {
    if (isAddingNewCard) {
      const validation = validateBillingPaymentForm(newCardValues);
      if (Object.keys(validation.errors).length > 0) {
        setNewCardErrors(validation.errors);
        return;
      }
    }
    setIsConfirmDialogOpen(true);
  }

  function handlePayAttempt() {
    if (isAddingNewCard) {
      const validation = validateBillingPaymentForm(newCardValues);
      if (Object.keys(validation.errors).length > 0) {
        setNewCardErrors(validation.errors);
        return;
      }
    }
    setIsRenewDialogOpen(true);
  }

  async function handleConfirmSave() {
    setIsSaving(true);
    try {
      await onSaveBillingMethod({
        companyId: account.id,
        billingMode: stagedBillingMode,
        paymentMethodId: stagedPaymentMethodId,
        newCardValues: isAddingNewCard ? newCardValues : undefined,
      });
      setIsConfirmDialogOpen(false);
      setActiveSubView("summary");
      if (isAddingNewCard) {
        setNewCardValues(InitialBillingPaymentFormValues);
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmUnlink() {
    await onUnlinkPaymentMethod();
    setStagedBillingMode(ManualBillingMode);
    setIsUnlinkDialogOpen(false);
  }

  async function handleConfirmRenew() {
    setIsRenewing(true);
    try {
      const payload: PaymentExecutionOptions = {
        billingMode: stagedBillingMode,
        paymentMethodId: stagedPaymentMethodId,
        newCardValues: isAddingNewCard ? newCardValues : undefined,
      };
      if (isExpired) {
        await onRenewSubscription(payload);
      } else {
        await onPayNow(payload);
      }
      setIsRenewDialogOpen(false);
      setActiveSubView("summary");
      if (isAddingNewCard) {
        setNewCardValues(InitialBillingPaymentFormValues);
      }
    } finally {
      setIsRenewing(false);
    }
  }

  async function handleConfirmCancel() {
    await onCancelSubscription();
    setIsCancelDialogOpen(false);
  }

  const confirmDescription =
    stagedBillingMode === AutoBillingMode
      ? isAddingNewCard
        ? `This will tokenize and save your card details with PayMongo and activate automatic renewals for ${account.name}.`
        : `This will set ${selectedSavedCard?.label ?? "the selected card"} as the default payment method for automatic renewal for ${account.name}.`
      : `This will switch ${account.name} to manual hosted checkout. Automatic recurring deductions will be disabled and renewals must be settled via PayMongo.`;

  const payConfirmDescription =
    stagedBillingMode === AutoBillingMode
      ? isAddingNewCard
        ? `This will save your new card with PayMongo, enable automatic renewal, and charge ${formatWorkspaceBillingCurrency(account.totalDue)} for ${account.name}.`
        : `This will charge ${formatWorkspaceBillingCurrency(account.totalDue)} to ${selectedSavedCard ? `${selectedSavedCard.brand} •••• ${selectedSavedCard.last4}` : "your selected card"} and extend access for ${account.name}.`
      : `This will launch PayMongo hosted checkout to settle ${formatWorkspaceBillingCurrency(account.totalDue)} (${account.billingCycle}) for ${account.name}.`;

  return (
    <div className="grid min-w-0 gap-4">
      {activeSubView === "summary" ? (
        <>
          {/* 1. Subscription Dates & Payment Method Summary */}
          <section className="min-w-0 rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/[0.04] sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-darknavy/10 pb-4">
              <div>
                <SectionTitle icon={CalendarClock} title="Subscription Setup" />
                <p className="mt-1 text-xs text-darknavy/55">
                  {account.planName} · {account.billingCycle} billing cycle
                </p>
              </div>
              <span
                className={joinClasses(
                  "inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold",
                  getCompanyStatusClassName(account.status),
                )}
              >
                {account.status}
              </span>
            </div>

            {/* Subscription Start and End Date */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-darknavy/10 bg-offwhite/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-darknavy/45">
                  Subscription Start Date
                </p>
                <p className="mt-1.5 text-base font-semibold text-darknavy">
                  {formatWorkspaceBillingDate(account.subscriptionStartDate)}
                </p>
              </div>
              <div className="rounded-lg border border-darknavy/10 bg-offwhite/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-darknavy/45">
                  Subscription End Date
                </p>
                <p className="mt-1.5 text-base font-semibold text-darknavy">
                  {formatWorkspaceBillingDate(account.subscriptionEndDate)}
                </p>
              </div>
            </div>

            {/* Subscription Payment Method Used */}
            <div className="mt-4 rounded-lg border border-darknavy/10 bg-white p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-darknavy/45">
                      Subscription Payment Method
                    </p>
                    <span className="inline-flex rounded-full bg-skyblue/12 px-2.5 py-0.5 text-xs font-semibold text-darknavy">
                      {selectedBillingMode === AutoBillingMode ? "Auto renewal" : "Manual payment"}
                    </span>
                  </div>

                  {selectedBillingMode === AutoBillingMode ? (
                    activeCard ? (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <div className="inline-flex items-center gap-2.5 rounded-md border border-darknavy/10 bg-offwhite/60 px-3 py-2">
                          <CreditCard className="h-4 w-4 text-skyblue" aria-hidden="true" />
                          <div>
                            <p className="font-mono text-sm font-semibold tracking-wider text-darknavy">
                              {activeCard.brand} •••• •••• •••• {activeCard.last4}
                            </p>
                            <p className="text-xs text-darknavy/55">Expires {activeCard.expiryLabel}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-darknavy/65">
                        Auto renewal selected · No saved card attached yet
                      </p>
                    )
                  ) : (
                    <p className="text-sm font-semibold text-darknavy">
                      {account.lastPaymentMethodDisplay ?? "Manual Payment (PayMongo Hosted Checkout)"}
                    </p>
                  )}
                </div>

                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                  {selectedBillingMode === AutoBillingMode && activeCard ? (
                    <button
                      type="button"
                      onClick={() => setIsUnlinkDialogOpen(true)}
                      className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-md border border-coralpink/30 bg-white px-3 text-xs font-semibold text-coralpink shadow-sm transition hover:bg-coralpink/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coralpink/20 sm:w-auto"
                    >
                      <Unlink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Unlink card</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleOpenChangePaymentMethod}
                    className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-2 rounded-md border border-darknavy/15 bg-white px-3.5 text-xs font-semibold text-darknavy shadow-sm transition hover:border-skyblue hover:bg-skyblue/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/20 sm:w-auto"
                  >
                    <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Change Payment Method</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenPayFlow}
                    className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-2 rounded-md bg-darknavy px-4 text-xs font-semibold text-offwhite shadow-sm transition hover:bg-skyblue hover:text-darknavy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/20 sm:w-auto"
                  >
                    <ReceiptText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{isExpired ? "Renew" : "Pay"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Expired / Renewal Status & Action */}
          {isExpired || isCancelled ? (
            <section
              className={joinClasses(
                "rounded-xl border p-5 shadow-sm shadow-darknavy/[0.04]",
                isExpired ? "border-coralpink/30 bg-coralpink/[0.04]" : "border-darknavy/10 bg-white",
              )}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <SectionTitle icon={RotateCw} title={isExpired ? "Subscription Expired" : "Subscription Renewal"} />
                    {isExpired ? (
                      <span className="inline-flex rounded-md bg-coralpink/15 px-2 py-0.5 text-xs font-semibold text-coralpink">
                        Expired
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-xs text-darknavy/65">
                    {isCancelled
                      ? `Subscription cancellation is scheduled for ${formatWorkspaceBillingDate(account.subscriptionEndDate)}. Reactivate now to keep uninterrupted access.`
                      : `Subscription ended on ${formatWorkspaceBillingDate(account.subscriptionEndDate)}. Renew now (${formatWorkspaceBillingCurrency(account.totalDue)} / ${account.billingCycle}) to restore active workspace access.`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {isCancelled ? (
                    <button
                      type="button"
                      onClick={() => void onReactivateSubscription()}
                      className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-citron/40 px-4 text-xs font-semibold text-darknavy shadow-sm transition hover:bg-citron/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-citron/20"
                    >
                      <RotateCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Reactivate Subscription</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleOpenPayFlow}
                      className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-darknavy px-4 text-xs font-semibold text-offwhite shadow-sm transition hover:bg-skyblue hover:text-darknavy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/20"
                    >
                      <RotateCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Renew Subscription</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          ) : null}

          {/* 3. Cancel Subscription Section */}
          {!isExpired ? (
            <section className="rounded-xl border border-coralpink/20 bg-coralpink/[0.03] p-5 shadow-sm shadow-darknavy/[0.04]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-coralpink">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    <span>Cancel Subscription</span>
                  </div>
                  <p className="mt-1 text-xs text-darknavy/60">
                    {isCancelled
                      ? `Subscription cancellation has been scheduled. Your workspace for ${account.name} remains active until ${formatWorkspaceBillingDate(account.subscriptionEndDate)}.`
                      : `Cancelling will disable auto-renewal for ${account.name}. Your workspace remains active until the end of your billing cycle on ${formatWorkspaceBillingDate(account.subscriptionEndDate)}.`}
                  </p>
                </div>
                {!isCancelled ? (
                  <button
                    type="button"
                    onClick={() => setIsCancelDialogOpen(true)}
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-coralpink/30 bg-white px-4 text-xs font-semibold text-coralpink shadow-sm transition hover:bg-coralpink/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coralpink/15"
                  >
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Cancel Subscription</span>
                  </button>
                ) : null}
              </div>
            </section>
          ) : null}
        </>
      ) : (
        /* Change Payment Method OR Pay Subscription View */
        <section className="rounded-xl border border-darknavy/10 bg-white p-5 shadow-sm shadow-darknavy/[0.04]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/10 pb-4">
            <div>
              <SectionTitle
                icon={activeSubView === "pay" ? ReceiptText : CreditCard}
                title={activeSubView === "pay" ? (isExpired ? "Renew Subscription" : "Pay Subscription") : "Change Payment Method"}
              />
              <p className="mt-1 text-xs text-darknavy/55">
                {activeSubView === "pay"
                  ? `Select your preferred payment method type to settle ${formatWorkspaceBillingCurrency(account.totalDue)} (${account.billingCycle}) for ${account.name}.`
                  : `Select Auto Renewal or Manual Payment for ${account.name}.`}
              </p>
            </div>
            <button
              type="button"
              onClick={handleBackToSummary}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-darknavy/10 px-3 text-xs font-semibold text-darknavy transition hover:border-skyblue hover:bg-skyblue/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Subscription</span>
            </button>
          </div>

          {activeSubView === "pay" ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-darknavy/10 bg-offwhite/60 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-darknavy/45">
                  Subscription Payment Summary
                </p>
                <p className="mt-1 text-sm font-semibold text-darknavy">
                  {account.planName} · {account.billingCycle}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-darknavy/45">Amount Due</p>
                <p className="mt-0.5 text-xl font-bold text-darknavy">
                  {formatWorkspaceBillingCurrency(account.totalDue)}
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-4">
            <BillingMethodSelector mode={stagedBillingMode} onChange={handleStagedModeChange} />
          </div>

          {stagedBillingMode === AutoBillingMode ? (
            <div className="mt-4 grid gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-darknavy/70">
                  Card for Auto Renewal <span className="text-coralpink">*</span>
                </span>
                <select
                  value={stagedPaymentMethodId}
                  onChange={handlePaymentMethodSelectChange}
                  className="h-10 w-full rounded-md border border-darknavy/10 bg-white px-3 text-sm font-semibold text-darknavy shadow-sm outline-none transition focus:border-skyblue focus:ring-4 focus:ring-skyblue/15"
                >
                  {paymentMethods.map((method) => (
                    <option key={method.id} value={method.id}>
                      {method.brand} •••• •••• •••• {method.last4} (Expires {method.expiryLabel})
                    </option>
                  ))}
                  <option value={NewPayMongoCardPaymentMethodId}>+ Add new PayMongo card</option>
                </select>
              </label>

              {isAddingNewCard ? (
                <BillingPaymentCardForm
                  errors={newCardErrors}
                  values={newCardValues}
                  onChange={handleNewCardFieldChange}
                />
              ) : selectedSavedCard ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-darknavy/10 bg-offwhite/50 p-3.5 text-xs text-darknavy/65">
                  <div>
                    <p className="font-semibold text-darknavy">Selected Card On File</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-darknavy">
                      {selectedSavedCard.brand} •••• •••• •••• {selectedSavedCard.last4}
                    </p>
                    <p className="mt-0.5">Expires {selectedSavedCard.expiryLabel}</p>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-skyblue/20 bg-skyblue/5 p-4 text-xs leading-relaxed text-darknavy/75">
              <p className="font-semibold text-darknavy">Manual Payment (PayMongo Hosted Checkout)</p>
              <p className="mt-1 text-darknavy/60">
                {activeSubView === "pay"
                  ? `You will be redirected to PayMongo Hosted Checkout to pay ${formatWorkspaceBillingCurrency(account.totalDue)} using GCash, Maya, QRPh, Card, or Direct Debit. No card will be saved for automatic deduction.`
                  : "No card will be automatically charged on renewal dates. You can initiate hosted checkout payments directly via PayMongo when invoices are due."}
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-col-reverse gap-2 border-t border-darknavy/8 pt-4 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={handleBackToSummary}
              disabled={isSaving || isRenewing}
              className="inline-flex h-10 w-full items-center justify-center rounded-md border border-darknavy/10 bg-white px-4 text-sm font-semibold text-darknavy transition hover:bg-offwhite disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Cancel
            </button>
            {activeSubView === "pay" ? (
              <button
                type="button"
                onClick={handlePayAttempt}
                disabled={isRenewing}
                className="inline-flex h-10 w-full items-center justify-center rounded-md bg-darknavy px-4 text-sm font-semibold text-offwhite shadow-sm transition hover:bg-skyblue hover:text-darknavy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/20 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {isRenewing
                  ? "Processing..."
                  : stagedBillingMode === AutoBillingMode
                    ? `Pay ${formatWorkspaceBillingCurrency(account.totalDue)} & Enable Auto Renewal`
                    : `Pay ${formatWorkspaceBillingCurrency(account.totalDue)} via Hosted Checkout`}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitAttempt}
                disabled={isSaving}
                className="inline-flex h-10 w-full items-center justify-center rounded-md bg-darknavy px-4 text-sm font-semibold text-offwhite shadow-sm transition hover:bg-skyblue hover:text-darknavy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/20 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {isSaving ? "Saving..." : "Save Payment Method"}
              </button>
            )}
          </div>
        </section>
      )}

      {/* Save Billing Method Dialog */}
      <AppDialog
        isOpen={isConfirmDialogOpen}
        isPending={isSaving}
        title="Save payment method changes?"
        description={confirmDescription}
        confirmLabel={stagedBillingMode === "MANUAL" ? "Confirm & Set Manual" : "Confirm & Save Card"}
        onCancel={() => setIsConfirmDialogOpen(false)}
        onConfirm={handleConfirmSave}
      />

      {/* Unlink Card Dialog */}
      <AppDialog
        isOpen={isUnlinkDialogOpen}
        title="Unlink card from subscription?"
        description={`This will remove ${activeCard?.brand ?? "your card"} ending in ${activeCard?.last4 ?? ""} from ${account.name} and switch the payment method to Manual Hosted Checkout. Automatic renewals will be disabled.`}
        confirmLabel="Unlink Card"
        onCancel={() => setIsUnlinkDialogOpen(false)}
        onConfirm={() => void handleConfirmUnlink()}
      />

      {/* Pay / Renew Subscription Dialog */}
      <AppDialog
        isOpen={isRenewDialogOpen}
        isPending={isRenewing}
        title={`${isExpired ? "Renew" : "Pay"} subscription for ${account.name}?`}
        description={payConfirmDescription}
        confirmLabel={stagedBillingMode === AutoBillingMode ? "Confirm & Pay" : "Proceed to Hosted Checkout"}
        onCancel={() => setIsRenewDialogOpen(false)}
        onConfirm={handleConfirmRenew}
      />

      {/* Cancel Subscription Dialog */}
      <AppDialog
        isOpen={isCancelDialogOpen}
        title={`Cancel subscription for ${account.name}?`}
        description={`Are you sure you want to cancel the subscription for ${account.name}? Your company will retain full access until the current billing period ends on ${formatWorkspaceBillingDate(account.subscriptionEndDate)}. After this date, company access will be suspended unless renewed.`}
        confirmLabel="Yes, Cancel Subscription"
        onCancel={() => setIsCancelDialogOpen(false)}
        onConfirm={() => void handleConfirmCancel()}
      />
    </div>
  );
}

export function TransactionFilters({
  onQueryChange,
  onStatusFilterChange,
  placeholder,
  query,
  statusFilter,
}: {
  onQueryChange: (query: string) => void;
  onStatusFilterChange: (status: WorkspaceBillingStatusFilterValue) => void;
  placeholder: string;
  query: string;
  statusFilter: WorkspaceBillingStatusFilterValue;
}) {
  return (
    <ModuleTableToolbar className="border-b border-darknavy/10 lg:grid-cols-[minmax(18rem,2.5fr)_minmax(12rem,1fr)_minmax(9rem,0.7fr)]">
      <ModuleTableSearch
        label="Search billing transactions"
        value={query}
        onChange={onQueryChange}
        placeholder={placeholder}
      />
      <ModuleTableFilterSelect
        label="Status"
        value={statusFilter}
        options={[
          { label: "All statuses", value: AllTransactionStatusFilter },
          ...TransactionStatusOptions.map((status) => ({
            label: status,
            value: status,
          })),
        ]}
        onChange={(value) => onStatusFilterChange(value as WorkspaceBillingStatusFilterValue)}
      />
      <ModuleTableResetButton
        onClick={() => {
          onQueryChange("");
          onStatusFilterChange(AllTransactionStatusFilter);
        }}
      >
        Reset
      </ModuleTableResetButton>
    </ModuleTableToolbar>
  );
}

export function InvoiceDetailDrawer({
  companyName,
  invoice,
  onClose,
}: {
  companyName: string;
  invoice: WorkspaceBillingInvoiceRecord | null;
  onClose: () => void;
}) {
  return (
    <ModuleDrawer
      isOpen={Boolean(invoice)}
      onClose={onClose}
      title={invoice?.invoiceNo ?? "Invoice"}
      eyebrow="Invoice detail"
      description={invoice?.description}
      maxWidthClassName="max-w-lg"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled
            className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-md border border-darknavy/10 px-3 text-sm font-semibold text-darknavy/35"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Mock only
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center rounded-md bg-darknavy px-4 text-sm font-semibold text-offwhite transition hover:bg-darknavy/90"
          >
            Close
          </button>
        </div>
      }
    >
      {invoice ? (
        <div className="grid gap-5 px-6 py-5">
          <div className="rounded-lg border border-darknavy/10 bg-offwhite p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-darknavy/45">Total</p>
                <p className="mt-1 text-2xl font-semibold text-darknavy">{formatWorkspaceBillingCurrency(invoice.amount)}</p>
              </div>
              <ModuleStatusBadge status={invoice.status} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <InfoLine label="Company" value={companyName} />
            <InfoLine label="Billing Mode" value={invoice.billingMode} />
            <InfoLine
              label="Billing Period"
              value={`${formatWorkspaceBillingDate(invoice.billingPeriodStart)} - ${formatWorkspaceBillingDate(invoice.billingPeriodEnd)}`}
            />
            <InfoLine label="Issued" value={formatWorkspaceBillingDate(invoice.issuedDate)} />
            <InfoLine label="Paid" value={invoice.paidDate ? formatWorkspaceBillingDate(invoice.paidDate) : "-"} />
            <InfoLine label="Payment Method" value={invoice.paymentMethodDisplay ?? "-"} />
            <InfoLine
              label="Provider Reference"
              value={invoice.providerReference ? `${invoice.provider ?? "Provider"} · ${invoice.providerReference}` : "-"}
            />
          </div>
          <div className="overflow-hidden rounded-lg border border-darknavy/10">
            {invoice.lineItems.map((line) => (
              <div key={line.label} className="flex justify-between gap-4 border-b border-darknavy/10 px-4 py-3 last:border-b-0">
                <span className="text-sm text-darknavy/65">{line.label}</span>
                <span className="text-sm font-semibold text-darknavy">{formatWorkspaceBillingCurrency(line.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </ModuleDrawer>
  );
}
