import { CalendarClock } from "lucide-react";
import { AppAdvancedDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import {
  AccountsPayableVoucherFieldShell,
  AccountsPayableVoucherReadOnlyFieldClassName,
  AccountsPayableVoucherTextField,
  AccountsPayableVoucherFieldClassName,
} from "@/app/src/products/accounting/ui/accounts-payable/accounts-payable-voucher/form/AccountsPayableVoucherFormFields";
import type { AccountsPayableVoucherInvoiceInformationProps } from "@/app/src/products/accounting/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherFormPageTypes";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";
import { TransactionDateInput } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFormFields";

export function AccountsPayableVoucherInvoiceInformationSection({
  page,
  canCreateTerms,
  isPayableAccountLoading,
  isResponsibilityCenterLoading,
  defaultPayableAccounts,
  termOptions,
  projectOptions,
  costCenterOptions,
  termEmptyMessage,
  projectEmptyMessage,
  onAddTerms,
  onOpenPaymentSchedule,
  onSelectTerm,
  onUpdateDocumentDate,
  onUpdateSupplierInvoiceDate,
  onAddProject,
  onSelectProject,
  onSelectCostCenter,
}: AccountsPayableVoucherInvoiceInformationProps) {
  return (
    <TransactionSection number={2} title="Invoice Information" collapsible>
      <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5 md:grid-cols-2">
        <div className="grid min-w-0 content-start gap-2.5">
          <AccountsPayableVoucherFieldShell
            controlId="accounts-payable-voucher-terms"
            label="Terms of Payment"
            error={page.errors.terms || page.errors.termId}
            isRequired
          >
            <AppAdvancedDropdown
              id="accounts-payable-voucher-terms"
              value={
                page.values.termId ||
                termOptions.find((option) => option.name.trim().toLowerCase() === page.values.terms.trim().toLowerCase())?.value ||
                ""
              }
              readOnly={page.isReadonly}
              addAction={!page.isReadonly && canCreateTerms ? { label: "Add Terms", onClick: onAddTerms } : undefined}
              options={termOptions}
              placeholder="Select Terms of Payment"
              searchPlaceholder="Search Terms of Payment"
              emptyMessage={termEmptyMessage}
              showSelectedDetails
              onChange={(value) => onSelectTerm(String(value))}
            />
          </AccountsPayableVoucherFieldShell>

          <AccountsPayableVoucherFieldShell controlId="accounts-payable-voucher-dueDate" label="Due Date" error={page.errors.dueDate}>
            <TransactionDateInput
              id="accounts-payable-voucher-dueDate"
              label="Due Date"
              value={page.values.dueDate}
              readOnly
              disabled={page.isReadonly}
              onChange={() => undefined}
              className={AccountsPayableVoucherReadOnlyFieldClassName}
            />
          </AccountsPayableVoucherFieldShell>

          <AccountsPayableVoucherFieldShell controlId="accounts-payable-voucher-payment-schedule" label="Payment Schedule">
            <button
              id="accounts-payable-voucher-payment-schedule"
              type="button"
              onClick={onOpenPaymentSchedule}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-darknavy/15 bg-white px-3 text-sm font-semibold text-darknavy shadow-sm transition hover:border-skyblue hover:bg-skyblue/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CalendarClock className="h-4 w-4 text-skyblue" />
              <span>
                {page.values.paymentSchedules.length ? `View Schedule (${page.values.paymentSchedules.length})` : "Payment Schedule"}
              </span>
            </button>
          </AccountsPayableVoucherFieldShell>

          <AccountsPayableVoucherFieldShell
            controlId="accounts-payable-voucher-currency"
            label="Currency"
            error={page.errors.currency}
            isRequired
          >
            <AppAdvancedDropdown
              id="accounts-payable-voucher-currency"
              className="w-full min-w-0"
              value={page.values.currency}
              readOnly={page.isReadonly}
              isClearable={false}
              options={page.currencyOptions}
              placeholder="Currency"
              searchPlaceholder="Search currency"
              onChange={(value) => page.updateCurrency(String(value))}
            />
          </AccountsPayableVoucherFieldShell>

          <AccountsPayableVoucherFieldShell
            controlId="accounts-payable-voucher-exchange-rate"
            label="Exchange Rate"
            error={page.errors.exchangeRate}
          >
            <input
              id="accounts-payable-voucher-exchange-rate"
              className={AccountsPayableVoucherFieldClassName}
              disabled={page.isReadonly || page.isExchangeRateLoading}
              min="0"
              name="exchangeRate"
              onChange={page.handleInputChange}
              step="0.000001"
              type="number"
              value={String(page.values.exchangeRate)}
            />
          </AccountsPayableVoucherFieldShell>

          <AccountsPayableVoucherFieldShell
            controlId="accounts-payable-voucher-credit-account"
            label="Default Payable Account"
            error={page.errors.creditAccountTitle || page.errors.creditAccountCode}
            isRequired
          >
            <ChartAccountDropdown
              id="accounts-payable-voucher-credit-account"
              accounts={defaultPayableAccounts}
              value={page.values.creditAccountTitle || page.values.creditAccountCode}
              valueField="id"
              readOnly={page.isReadonly || isPayableAccountLoading}
              isClearable
              ariaInvalid={Boolean(page.errors.creditAccountTitle || page.errors.creditAccountCode)}
              emptyMessage="No default payable accounts found."
              placeholder="Select payable account"
              searchPlaceholder="Search payable account"
              showSelectedDetails
              onChange={() => undefined}
              onSelectAccount={(account) => {
                page.updateHeaderField("creditAccountCode", account?.accountNumber ?? "");
                page.updateHeaderField("creditAccountTitle", account?.accountName ?? "");
                page.updateHeaderField("creditAccountId", account?.id);
              }}
            />
          </AccountsPayableVoucherFieldShell>
        </div>

        <div className="grid min-w-0 content-start gap-2.5">
          <AccountsPayableVoucherTextField
            label="APV No."
            name="transactionNo"
            value={page.values.transactionNo}
            error={page.errors.transactionNo}
            disabled
            isRequired
            onChange={page.handleInputChange}
          />
          <AccountsPayableVoucherFieldShell
            controlId="accounts-payable-voucher-documentDate"
            label="APV Date"
            error={page.errors.documentDate}
            isRequired
          >
            <TransactionDateInput
              id="accounts-payable-voucher-documentDate"
              label="APV Date"
              value={page.values.documentDate}
              disabled={page.isReadonly}
              readOnly={page.isReadonly}
              onChange={onUpdateDocumentDate}
              className={AccountsPayableVoucherFieldClassName}
            />
          </AccountsPayableVoucherFieldShell>
          <AccountsPayableVoucherTextField
            label="Supplier Invoice No."
            name="supplierInvoiceNo"
            value={page.values.supplierInvoiceNo}
            error={page.errors.supplierInvoiceNo}
            disabled={page.isReadonly}
            onChange={page.handleInputChange}
          />
          <AccountsPayableVoucherFieldShell
            controlId="accounts-payable-voucher-supplierInvoiceDate"
            label="Supplier Invoice Date"
            error={page.errors.supplierInvoiceDate}
          >
            <TransactionDateInput
              id="accounts-payable-voucher-supplierInvoiceDate"
              label="Supplier Invoice Date"
              value={page.values.supplierInvoiceDate}
              disabled={page.isReadonly}
              readOnly={page.isReadonly}
              onChange={onUpdateSupplierInvoiceDate}
              className={AccountsPayableVoucherFieldClassName}
            />
          </AccountsPayableVoucherFieldShell>
          <AccountsPayableVoucherFieldShell
            controlId="accounts-payable-voucher-projectName"
            label="Project Name"
            error={page.errors.projectName}
          >
            <AppAdvancedDropdown
              id="accounts-payable-voucher-projectName"
              value={page.values.projectName}
              readOnly={page.isReadonly}
              addAction={!page.isReadonly ? { label: "Add Project Name", onClick: onAddProject } : undefined}
              options={projectOptions}
              placeholder="Select Project Name"
              searchPlaceholder="Search Project Name"
              emptyMessage={projectEmptyMessage}
              onChange={(value) => onSelectProject(String(value))}
            />
          </AccountsPayableVoucherFieldShell>
          <AccountsPayableVoucherFieldShell
            controlId="accounts-payable-voucher-cost-center"
            label="Cost Center"
            error={page.errors.responsibilityCenter}
          >
            <AppAdvancedDropdown
              id="accounts-payable-voucher-cost-center"
              value={page.values.responsibilityCenterId ?? ""}
              readOnly={page.isReadonly || isResponsibilityCenterLoading}
              options={costCenterOptions}
              placeholder="Select Cost Center"
              searchPlaceholder="Search Cost Center"
              emptyMessage="No active cost centers found."
              onChange={(value) => onSelectCostCenter(String(value))}
            />
          </AccountsPayableVoucherFieldShell>
          <AccountsPayableVoucherTextField
            label="Status"
            name="status"
            value={page.values.status}
            error={page.errors.status}
            disabled={page.isReadonly}
            readOnly
            onChange={page.handleInputChange}
          />
        </div>
      </div>
    </TransactionSection>
  );
}
