import { AdvancesToSuppliersPaymentTypeDropdownOptions } from "@gr8books/frontend/products/books/constants/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersConstants";
import type { AdvancesToSuppliersActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { AdvancesToSuppliersReferenceSection } from "@gr8books/frontend/products/books/ui/cash-disbursements/advances-to-suppliers/action/AdvancesToSuppliersReferenceSection";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { PercentageNumberField } from "@gr8books/frontend/shared/ui/form-controls/PercentageNumberField";
import { TransactionField, TransactionFieldClassName, TransactionDateField, TransactionTextField } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";

export function AdvancesToSuppliersDetailsFields({
  canAddPartyName, canAddProjectName, canAddResponsibilityCenter,
  canAddDisbursementType, onOpenDisbursementTypeDrawer,
  onOpenPartyDrawer, onOpenProjectDrawer, onOpenResponsibilityCenterDrawer, page,
}: {
  canAddPartyName: boolean;
  canAddProjectName: boolean;
  canAddResponsibilityCenter: boolean;
  canAddDisbursementType: boolean;
  onOpenDisbursementTypeDrawer: () => void;
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  page: AdvancesToSuppliersActionPageState;
}) {
  const isFixedAmount = page.values.advancePaymentType === "Fixed Amount";
  return (
    <div className="grid gap-2.5">
      <div className="grid gap-2.5 xl:grid-cols-2">
        <TransactionSection collapsible number={1} title="General Information" className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields">
          <div className="grid min-w-0 content-start gap-2.5">
            <div className="min-w-0">
              <TransactionField compact label="Party Name" error={page.errors.partyName} isRequired>
                <AppLookupDropdown value={page.values.partyCode} options={page.partyOptions} readOnly={page.isReadonly}
                  placeholder={page.isReadonly ? "" : page.isLookupLoading ? "Loading Party Names" : "Select Party Name"} searchPlaceholder="Search Party Name"
                  addAction={!page.isReadonly && canAddPartyName ? { label: "Add Party Name", onClick: onOpenPartyDrawer } : undefined}
                  onOpen={page.handlePartyLookupOpen} onSearchChange={page.setPartySearch}
                  onChange={(code, name) => {
                    const party = page.partyOptions.find((option) => option.value === code);
                    page.updateField("partyId", party?.partyId ?? "");
                    page.updateField("partyCode", code);
                    page.updateField("partyName", party?.partyName ?? name);
                  }} />
              </TransactionField>
            </div>
            <div className="min-w-0">
              <TransactionField compact label="Responsibility Center">
                <AppLookupDropdown value={page.values.responsibilityCenterCode} options={page.responsibilityCenterOptions}
                  readOnly={page.isReadonly} placeholder={page.isReadonly ? "" : "Select Responsibility Center"} searchPlaceholder="Search Responsibility Center"
                  addAction={!page.isReadonly && canAddResponsibilityCenter ? { label: "Add Responsibility Center", onClick: onOpenResponsibilityCenterDrawer } : undefined}
                  onOpen={page.handleResponsibilityCenterLookupOpen} onSearchChange={page.setResponsibilityCenterSearch}
                  onChange={(code, name) => { page.updateField("responsibilityCenterCode", code); page.updateField("responsibilityCenter", name); }} />
              </TransactionField>
            </div>
            <div className="min-w-0">
              <TransactionField compact label="Project Name">
                <AppLookupDropdown value={page.values.projectCode} options={page.projectOptions} readOnly={page.isReadonly}
                  placeholder={page.isReadonly ? "" : "Select Project Name"} searchPlaceholder="Search Project Name"
                  addAction={!page.isReadonly && canAddProjectName ? { label: "Add Project Name", onClick: onOpenProjectDrawer } : undefined}
                  onOpen={page.handleProjectLookupOpen}
                  onChange={(code, name) => { page.updateField("projectCode", code); page.updateField("projectName", name); }} />
              </TransactionField>
            </div>
            <div className="min-w-0">
              <TransactionField compact label="Remarks">
                <AppLimitedTextarea value={page.values.remarks} readOnly={page.isReadonly}
                  onChange={(event) => page.updateField("remarks", event.target.value)}
                  className={`${TransactionFieldClassName} min-h-28 max-w-full resize py-3`} placeholder={page.isReadonly ? "" : "Enter remarks (optional)..."} />
              </TransactionField>
            </div>
          </div>
        </TransactionSection>
        <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields">
          <div className="grid min-w-0 grid-cols-1 content-start gap-2.5 @min-[40rem]/transaction-form:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @min-[40rem]/transaction-form:[--transaction-form-label-width:10rem]">
            <TransactionTextField compact value={page.values.transactionNo} isReadonly={page.isTransactionNumberReadonly} isRequired label="ATS No."
              error={page.errors.transactionNo} onValueChange={(value) => page.updateField("transactionNo", value)}
            />
            <div className="min-w-0 @min-[40rem]/transaction-form:[--transaction-form-label-width:7.5rem]">
              <TransactionDateField compact value={page.values.documentDate} isReadonly={page.isReadonly} isRequired label="ATS Date"
                error={page.errors.documentDate} onValueChange={(value) => page.updateField("documentDate", value)} />
            </div>
            <TransactionField compact controlId="ats-currency" label="Currency" error={page.errors.currency} isRequired>
              <AppAdvancedDropdown id="ats-currency" className="w-full min-w-0" value={page.values.currency}
                readOnly={page.isReadonly} isClearable={false} menuMinWidth={320} options={page.currencyOptions}
                placeholder={page.isReadonly ? "" : "Currency"} searchPlaceholder="Search Currency" onChange={(value) => page.updateCurrency(String(value))} />
            </TransactionField>
            <TransactionField
              compact
              className="@min-[40rem]/transaction-form:[--transaction-form-label-width:7.5rem]"
              controlId="ats-exchange-rate"
              label="Exchange Rate"
              error={page.errors.exchangeRate}
            >
              <input id="ats-exchange-rate" type="text" inputMode="decimal" value={page.values.exchangeRate}
                readOnly={page.isReadonly} disabled={page.isExchangeRateLoading && !page.isReadonly}
                onChange={(event) => page.updateField("exchangeRate", formatExchangeRateInput(event.target.value))}
                className={`${TransactionFieldClassName} text-right tabular-nums${page.isReadonly || page.isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
                placeholder={page.isReadonly ? "" : "0.00"} />
            </TransactionField>
            <TransactionField compact className="col-span-full" label="Disbursement Type" error={page.errors.disbursementType ?? page.errors.accountCode} isRequired>
              <AppLookupDropdown value={page.values.disbursementType} options={page.accountOptions} readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : page.isLookupLoading ? "Loading Disbursement Types" : "Select Disbursement Type"}
                addAction={!page.isReadonly && canAddDisbursementType ? { label: "Add Disbursement Type", onClick: onOpenDisbursementTypeDrawer } : undefined}
                searchPlaceholder="Search Disbursement Type" onOpen={page.handleAccountLookupOpen} onSearchChange={page.setAccountSearch}
                onChange={(value) => {
                  const selectedType = page.accountOptions.find((option) => option.value === value);
                  page.updateField("disbursementTypeId", selectedType?.id ?? "");
                  page.updateField("disbursementType", value);
                  page.updateField("accountId", selectedType?.chartAccountId ?? "");
                  page.updateField("accountCode", selectedType?.accountCode ?? "");
                  page.updateField("accountTitle", selectedType?.accountTitle ?? "");
                }} />
            </TransactionField>
            <TransactionTextField compact value={page.values.status} isReadonly label="Status" onValueChange={() => undefined} />
          </div>
        </TransactionSection>
      </div>
      <AdvancesToSuppliersReferenceSection poReference={page.values.poReference} />
      <TransactionSection collapsible number={4} title="Advance Computation" className="transaction-compact-fields transaction-square-compact-fields">
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          <FormField htmlFor="ats-po-amount" label="Basis Amount" error={page.errors.totalPoAmount} required>
            <MoneyNumberField id="ats-po-amount" value={page.values.totalPoAmount} min="0" readOnly={page.isReadonly}
              onValueChange={(value) => page.updateField("totalPoAmount", value)}
              className={`${TransactionFieldClassName} text-right tabular-nums`} placeholder={page.isReadonly ? "" : "0.00"} />
          </FormField>
          <FormField htmlFor="ats-advance-payment-type" label="Advance Payment Type" required>
            <AppAdvancedDropdown id="ats-advance-payment-type" value={page.values.advancePaymentType}
              readOnly={page.isReadonly} isClearable={false} options={AdvancesToSuppliersPaymentTypeDropdownOptions}
              placeholder={page.isReadonly ? "" : "Select Advance Payment Type"} searchPlaceholder="Search Payment Type"
              onChange={(value) => page.updateField("advancePaymentType", value as "Percentage" | "Fixed Amount")} />
          </FormField>
          <FormField htmlFor="ats-advance-percentage" label="Advance Payment (%)" error={page.errors.advancePaymentPercentage} required>
            <PercentageNumberField id="ats-advance-percentage" value={page.values.advancePaymentPercentage} readOnly={page.isReadonly || isFixedAmount}
              onValueChange={(value) => page.updateField("advancePaymentPercentage", value)}
              className={`${TransactionFieldClassName} text-right tabular-nums${isFixedAmount ? " transaction-readonly-placeholder" : ""}`}
              placeholder={page.isReadonly || isFixedAmount ? "" : "0.00"} />
          </FormField>
          <FormField htmlFor="ats-advance-amount" label="Amount of Advance Payment" error={page.errors.advancePaymentAmount} required>
            <MoneyNumberField id="ats-advance-amount" value={page.values.advancePaymentAmount} min="0" readOnly={page.isReadonly || !isFixedAmount}
              onValueChange={(value) => page.updateField("advancePaymentAmount", value)}
              className={`${TransactionFieldClassName} text-right tabular-nums${!isFixedAmount ? " transaction-readonly-placeholder" : ""}`}
              placeholder={page.isReadonly || !isFixedAmount ? "" : "0.00"} />
          </FormField>
        </div>
      </TransactionSection>
    </div>
  );
}
