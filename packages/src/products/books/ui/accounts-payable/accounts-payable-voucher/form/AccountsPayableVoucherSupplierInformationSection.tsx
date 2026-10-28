import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import {
  AccountsPayableVoucherFieldShell,
  AccountsPayableVoucherTextField,
  AccountsPayableVoucherTextareaField,
} from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/form/AccountsPayableVoucherFormFields";
import type { AccountsPayableVoucherSupplierInformationProps } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherFormPageTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

const RemarksMaxLength = 500;

export function AccountsPayableVoucherSupplierInformationSection({
  page,
  canCreateParty,
  partyOptions,
  partyRecords,
  partyEmptyMessage,
  projectOptions,
  projectEmptyMessage,
  onAddParty,
  onAddProject,
  onRefreshPartyOptions,
  onSelectParty,
  onSelectProject,
}: AccountsPayableVoucherSupplierInformationProps) {
  return (
    <TransactionSection number={1} title="Supplier Information" collapsible>
      <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5">
        <AccountsPayableVoucherFieldShell
          controlId="accounts-payable-voucher-party"
          label="Party Name"
          error={page.errors.partyName || page.errors.partyCode}
          isRequired
        >
          <div className="min-w-0">
            <AppAdvancedDropdown
              id="accounts-payable-voucher-party"
              value={page.values.partyCode}
              readOnly={page.isReadonly}
              addAction={!page.isReadonly && canCreateParty ? { label: "Add Party Name", onClick: onAddParty } : undefined}
              options={partyOptions}
              placeholder="Select Party Name"
              searchPlaceholder="Search Party Name"
              emptyMessage={partyEmptyMessage}
              showSelectedDetails
              onOpen={onRefreshPartyOptions}
              onChange={(value) => {
                const code = String(value);
                const party = partyRecords.find((record) => record.partyCodeNo === code);
                const option = partyOptions.find((currentOption) => currentOption.value === code);
                onSelectParty(party ?? null, option?.name ?? "");
              }}
            />
          </div>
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

        <AccountsPayableVoucherTextField
          label="Address"
          name="address"
          value={page.values.address}
          error={page.errors.address}
          disabled={page.isReadonly}
          onChange={page.handleInputChange}
        />
        <AccountsPayableVoucherTextField
          label="Contact Person"
          name="contactPerson"
          value={page.values.contactPerson}
          error={page.errors.contactPerson}
          disabled={page.isReadonly}
          onChange={page.handleInputChange}
        />
        <AccountsPayableVoucherTextField
          label="Contact No"
          name="contactNo"
          value={page.values.contactNo}
          error={page.errors.contactNo}
          disabled={page.isReadonly}
          onChange={page.handleInputChange}
        />
        <AccountsPayableVoucherTextareaField
          label="Remarks"
          placeholder="Enter remarks (optional)..."
          name="remarks"
          value={page.values.remarks}
          error={page.errors.remarks}
          disabled={page.isReadonly}
          maxLength={RemarksMaxLength}
          onChange={page.handleInputChange}
        />
      </div>
    </TransactionSection>
  );
}
