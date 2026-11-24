import {
  PurchaseJournalCurrencyOptions,
  PurchaseJournalStatusOptions,
  PurchaseJournalTermsOptions,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import type {
  PurchaseJournalFieldUpdater,
  PurchaseJournalFormErrors,
  PurchaseJournalFormValues,
  PurchaseJournalStatus,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  PurchaseRequestDateField,
  PurchaseRequestDropdownClassName,
  PurchaseRequestFieldShell,
  PurchaseRequestSelectField,
  PurchaseRequestTextareaClassName,
  PurchaseRequestTextField,
} from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/form/PurchaseRequestFieldControls";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

type PurchaseJournalDetailsFieldsProps = {
  errors: PurchaseJournalFormErrors;
  isReadonly: boolean;
  isTransactionNumberReadonly: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  values: PurchaseJournalFormValues;
  onOpenPartyDrawer: () => void;
  onSelectParty: (partyCode: string, partyName: string) => void;
  onSelectResponsibilityCenter: (centerId: string, centerName: string) => void;
  onUpdateField: PurchaseJournalFieldUpdater;
};

const TermsOptions = PurchaseJournalTermsOptions.map((term) => term.label);

export function PurchaseJournalDetailsFields({
  errors,
  isReadonly,
  isTransactionNumberReadonly,
  partyOptions,
  responsibilityCenterOptions,
  values,
  onOpenPartyDrawer,
  onSelectParty,
  onSelectResponsibilityCenter,
  onUpdateField,
}: PurchaseJournalDetailsFieldsProps) {
  return (
    <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
      <TransactionSection number={1} title="Supplier Information" collapsible>
        <div className="transaction-compact-fields purchase-request-compact-fields grid min-w-0 gap-2.5">
          <PurchaseRequestFieldShell controlId="purchase-journal-supplier" label="Supplier" isRequired>
            <AppLookupDropdown
              id="purchase-journal-supplier"
              className={PurchaseRequestDropdownClassName}
              value={values.vceCode}
              readOnly={isReadonly}
              options={partyOptions}
              placeholder="Select a vendor"
              searchPlaceholder="Search vendors"
              showSelectedDetails
              addAction={!isReadonly ? { label: "Add Vendor", onClick: onOpenPartyDrawer } : undefined}
              onChange={onSelectParty}
            />
            <FieldError message={errors.vceCode} inline />
          </PurchaseRequestFieldShell>
          <PurchaseRequestTextField
            id="purchase-journal-supplier-address"
            label="Address"
            readOnly={isReadonly}
            value={values.supplierAddress}
            onChange={(value) => onUpdateField("supplierAddress", value)}
          />
          <PurchaseRequestTextField
            id="purchase-journal-supplier-tin"
            label="TIN"
            readOnly={isReadonly}
            value={values.supplierTin}
            onChange={(value) => onUpdateField("supplierTin", value)}
          />
          <div className="purchase-request-currency-rate-row grid min-w-0 gap-2.5 sm:grid-cols-2">
            <PurchaseRequestTextField
              id="purchase-journal-invoice-no"
              label="Invoice No."
              maxLength={60}
              readOnly={isReadonly}
              value={values.invoiceNo}
              onChange={(value) => onUpdateField("invoiceNo", value)}
            />
            <PurchaseRequestDateField
              id="purchase-journal-invoice-date"
              label="Invoice Date"
              readOnly={isReadonly}
              value={values.invoiceDate}
              onChange={(value) => onUpdateField("invoiceDate", value)}
            />
          </div>
          <PurchaseRequestFieldShell controlId="purchase-journal-remarks" label="Remarks">
            <textarea
              id="purchase-journal-remarks"
              value={values.remarks}
              readOnly={isReadonly}
              maxLength={250}
              placeholder="Enter remarks (optional)..."
              onChange={(event) => onUpdateField("remarks", event.target.value)}
              className={PurchaseRequestTextareaClassName}
            />
          </PurchaseRequestFieldShell>
        </div>
      </TransactionSection>

      <TransactionSection number={2} title="Journal Information" collapsible>
        <div className="transaction-compact-fields purchase-request-compact-fields grid min-w-0 gap-2.5 md:grid-cols-2">
          <div className="grid min-w-0 content-start gap-2.5">
            <div>
              <PurchaseRequestTextField
                id="purchase-journal-trans-no"
                label="PJ No."
                isRequired={!isTransactionNumberReadonly}
                readOnly={isReadonly || isTransactionNumberReadonly}
                value={values.transNo}
                onChange={(value) => onUpdateField("transNo", value)}
              />
              <FieldError message={errors.transNo} />
            </div>
            <PurchaseRequestDateField
              id="purchase-journal-date"
              label="PJ Date"
              isRequired
              readOnly={isReadonly}
              value={values.journalDate}
              onChange={(value) => onUpdateField("journalDate", value)}
            />
            <PurchaseRequestDateField
              id="purchase-journal-posting-date"
              label="Posting Date"
              readOnly={isReadonly}
              value={values.postingDate}
              onChange={(value) => onUpdateField("postingDate", value)}
            />
            <PurchaseRequestTextField
              id="purchase-journal-reference-no"
              label="Reference (PO/RR)"
              maxLength={60}
              readOnly={isReadonly}
              value={values.referenceNo}
              onChange={(value) => onUpdateField("referenceNo", value)}
            />
          </div>
          <div className="grid min-w-0 content-start gap-2.5">
            <PurchaseRequestSelectField
              id="purchase-journal-terms"
              label="Terms"
              readOnly={isReadonly}
              value={values.terms}
              options={TermsOptions}
              onChange={(value) => onUpdateField("terms", value)}
            />
            <PurchaseRequestDateField
              id="purchase-journal-due-date"
              label="Due Date"
              readOnly={isReadonly}
              value={values.dueDate}
              onChange={(value) => onUpdateField("dueDate", value)}
            />
            <PurchaseRequestSelectField
              id="purchase-journal-currency"
              label="Currency"
              isRequired
              readOnly={isReadonly}
              value={values.currency}
              options={PurchaseJournalCurrencyOptions}
              onChange={(value) => onUpdateField("currency", value)}
            />
            <PurchaseRequestFieldShell controlId="purchase-journal-responsibility-center" label="Responsibility Center">
              <AppLookupDropdown
                id="purchase-journal-responsibility-center"
                className={PurchaseRequestDropdownClassName}
                value={values.responsibilityCenterId || values.responsibilityCenter}
                readOnly={isReadonly}
                options={responsibilityCenterOptions}
                placeholder="Select Responsibility Center"
                searchPlaceholder="Search Responsibility Center"
                onChange={onSelectResponsibilityCenter}
              />
            </PurchaseRequestFieldShell>
            <PurchaseRequestSelectField
              id="purchase-journal-status"
              label="Status"
              readOnly
              value={values.status}
              options={PurchaseJournalStatusOptions}
              onChange={(value) => onUpdateField("status", value as PurchaseJournalStatus)}
            />
          </div>
        </div>
      </TransactionSection>
    </div>
  );
}

function FieldError({ message, inline = false }: { message?: string; inline?: boolean }) {
  if (!message) return null;
  return <p className={`mt-1 text-xs font-semibold text-coralpink ${inline ? "" : "sm:pl-[10.5rem]"}`}>{message}</p>;
}
