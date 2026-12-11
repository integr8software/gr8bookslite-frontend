import { isAmountEditableSourceEntry, isCashAdvanceSettlementEntry, isPaymentVoucherSourceLockedEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCopyFromData";
import { isCashAdvanceReimbursementEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCopyFromData";
import { AccountingPartyFallbackValuePrefix } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { syncTaxDetailsAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import {
  getPartyDefaultEwtCode,
  getPartyDefaultVatCode,
  getPartyDefaultVatTaxId,
} from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import {
  isGeneratedEwtEntry,
  isGeneratedVatEntry,
  isPaymentCreditEntry,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { isPaymentVoucherCopiedApvEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCopyFromData";
import type {
  DisbursementAccountingEntryColumnsParams,
  DisbursementEntryColumnId,
  DisbursementExpenseEntryColumnsParams,
  ExpenseEntryColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import type { DisbursementLineEntry } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryInputCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { moduleDataEntryDropdownClassName } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell";
import {
  findEwtTaxId,
  getEwtPercentFromCode,
  getEwtTaxOptionValue,
  getEwtTaxSelection,
  AtcTreatmentSelectionOptions,
  getVatPercentFromRate,
  getVatRateFromCode,
  getVatTaxOptionValue,
  getVatTaxSelection,
  parsePercentage,
} from "@gr8books/frontend/shared/data/tax/TaxData";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

export function createDisbursementAccountingEntryColumns({
  bankAccount,
  canAddPartyName,
  chartAccounts,
  columnLabels,
  columnWidths,
  ewtOptions,
  expenseAccounts,
  isReadonly,
  onAccountTitleLookupOpen,
  onAddPartyName,
  onTaxLookupOpen,
  onUpdateEntry,
  onUpdateEntryFields,
  partyOptions,
  reimbursementJournalNo,
  taxCodes,
  vatOptions,
  responsibilityCenterOptions,
}: DisbursementAccountingEntryColumnsParams): Record<DisbursementEntryColumnId, ModuleDataEntryColumn<DisbursementLineEntry>> {
  return {
    accountCode: {
      header: columnLabels.accountCode,
      id: "accountCode",
      preserveWidth: true,
      width: columnWidths.accountCode,
      widthClassName: "w-[12rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={entry.accountCode ?? ""} readOnly />
      ),
    },
    accountName: {
      header: columnLabels.accountName,
      id: "accountName",
      width: columnWidths.accountName,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => {
        const hasLinkedBankPostingAccount = Boolean(
          bankAccount && chartAccounts.some((account) => account.accountNumber === bankAccount.accountCode),
        );
        const selectedFallbackOption =
          bankAccount &&
          isPaymentCreditEntry(entry) &&
          !hasLinkedBankPostingAccount &&
          bankAccount.accountCode.trim() &&
          bankAccount.accountTitle.trim()
            ? {
                description: "Linked bank account; verify its posting account in Bank Accounts.",
                disabled: true,
                label: bankAccount.accountCode,
                name: bankAccount.accountTitle,
                value: bankAccount.accountCode,
              }
            : undefined;

        return (
          <ChartAccountDropdown
            accounts={chartAccounts}
            accountCode={entry.accountCode}
            selectedFallbackOption={selectedFallbackOption}
            value={entry.accountName}
            valueField="accountName"
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            isClearable
            className={moduleDataEntryDropdownClassName}
            placeholder={isReadonly || isPaymentVoucherSourceLockedEntry(entry) ? "" : "Select Account Title"}
            searchPlaceholder="Search Account Title"
            onOpen={onAccountTitleLookupOpen}
            onChange={() => undefined}
            onSelectAccount={(account) =>
              onUpdateEntryFields(entry.id, {
                accountCode: account?.accountNumber ?? "",
                accountName: account?.accountName ?? "",
                disbursementType:
                  expenseAccounts.find((expenseAccount) => expenseAccount.accountNumber === account?.accountNumber)?.accountName ?? "",
              })
            }
          />
        );
      },
    },
    debit: {
      header: columnLabels.debit,
      id: "debit",
      preserveWidth: true,
      width: columnWidths.debit,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell
          align="right"
          value={Number(entry.debit ?? 0) !== 0 ? formatAmount(entry.debit) : null}
        />
      ),
    },
    credit: {
      header: columnLabels.credit,
      id: "credit",
      preserveWidth: true,
      width: columnWidths.credit,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell
          align="right"
          value={Number(entry.credit ?? 0) !== 0 ? formatAmount(entry.credit) : null}
        />
      ),
    },
    checkNo: {
      header: columnLabels.checkNo,
      id: "checkNo",
      width: columnWidths.checkNo,
      widthClassName: "w-[12rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          value={entry.checkNo ?? ""}
          placeholder=""
          onChange={(value) => onUpdateEntry(entry.id, "checkNo", value)}
          readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
        />
      ),
    },
    checkStatus: {
      header: columnLabels.checkStatus,
      id: "checkStatus",
      width: columnWidths.checkStatus,
      widthClassName: "w-[11rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          value={entry.checkStatus ?? ""}
          readOnly
        />
      ),
    },
    checkDate: {
      header: columnLabels.checkDate,
      id: "checkDate",
      width: columnWidths.checkDate,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell formattedDate
          id={context.fieldId}
          name={context.fieldName}
          type="date"
          value={entry.checkDate ?? ""}
          placeholder=""
          readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
          onChange={(value) => onUpdateEntry(entry.id, "checkDate", value)}
        />
      ),
    },
    particulars: {
      header: columnLabels.particulars,
      id: "particulars",
      width: columnWidths.particulars,
      widthClassName: "w-[16rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          value={entry.particulars ?? entry.remarks ?? ""}
          isReadonly={isReadonly || isCashAdvanceReimbursementEntry(entry)}
          dialogTitle="Particulars"
          placeholder=""
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => onUpdateEntry(entry.id, "particulars", value)}
        />
      ),
    },
    partyCode: {
      header: columnLabels.partyCode,
      id: "partyCode",
      preserveWidth: true,
      width: columnWidths.partyCode,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={entry.partyCode ?? ""} readOnly />
      ),
    },
    partyName: {
      header: columnLabels.partyName,
      id: "partyName",
      width: columnWidths.partyName,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => {
        const partyName = (entry.partyName ?? "").trim();
        const selectedOption = partyOptions.find(
          (option) =>
            option.name.toLowerCase() === partyName.toLowerCase() ||
            (entry.partyCode && option.value === entry.partyCode),
        );
        const dropdownValue = selectedOption
          ? selectedOption.value
          : partyName
            ? `${AccountingPartyFallbackValuePrefix}${partyName}`
            : "";

        return (
          <AppAdvancedDropdown
            addAction={
              canAddPartyName && !isReadonly && !isPaymentVoucherSourceLockedEntry(entry)
                ? {
                    label: "Add Party Name",
                    onClick: onAddPartyName,
                  }
                : undefined
            }
            className={moduleDataEntryDropdownClassName}
            isClearable
            options={partyOptions}
            placeholder=""
            searchPlaceholder="Search Party Name"
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            value={dropdownValue}
            onChange={(value) => {
              const selectedParty = partyOptions.find((option) => option.value === value);
              if (isPaymentVoucherCopiedApvEntry(entry)) {
                onUpdateEntryFields(entry.id, {
                  partyCode: selectedParty?.value.startsWith(AccountingPartyFallbackValuePrefix)
                    ? ""
                    : (selectedParty?.label ?? ""),
                  partyName: selectedParty?.name ?? "",
                });
                return;
              }
              const vatCode = getPartyDefaultVatCode(selectedParty, taxCodes);
              const vatTypeId = getPartyDefaultVatTaxId(selectedParty, taxCodes);
              const atcCode = getPartyDefaultEwtCode(selectedParty, taxCodes);
              const nextTaxRate = vatCode ? getVatRateFromCode(vatCode, taxCodes) : "0%";
              const vatPercent = vatCode ? getVatPercentFromRate(getVatRateFromCode(vatCode, taxCodes)) : 0;
              const atcId = findEwtTaxId(taxCodes, atcCode, selectedParty?.defaultPurchaseEwtTaxSourceKey);
              const atcTax = taxCodes.find((tax) => tax.id === atcId);
              const atcPercent = atcTax ? parsePercentage(atcTax.taxRate) : atcCode ? getEwtPercentFromCode(atcCode, taxCodes) : 0;
              const taxDetails = syncTaxDetailsAmount(
                {
                  ...entry.taxDetails,
                  vatCode,
                  vatType: vatCode,
                  vatPercent,
                  atcCode,
                  atcPercent,
                  atcTreatment: atcCode ? "Inclusive" : "None",
                },
                parseMoneyNumberInput(entry.taxDetails?.grossAmount ?? entry.debit ?? entry.credit),
                nextTaxRate,
              );

              onUpdateEntryFields(entry.id, {
                debit: taxDetails.grossAmount,
                partyCode: selectedParty?.value.startsWith(AccountingPartyFallbackValuePrefix)
                  ? ""
                  : (selectedParty?.label ?? ""),
                partyName: selectedParty?.name ?? "",
                atcCode,
                atcId: atcId || undefined,
                taxDetails,
                taxRate: nextTaxRate,
                vatType: vatCode,
                vatTypeId,
              });
            }}
          />
        );
      },
    },
    refId: {
      header: columnLabels.refId,
      id: "refId",
      width: columnWidths.refId,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => isCashAdvanceReimbursementEntry(entry) ? (
        <ModuleDataEntryReadonlyCell value={reimbursementJournalNo ? `JV:${reimbursementJournalNo}` : ""} />
      ) : (
        // Ref ID is the linked source number (derived from the line link); lines keep no typed reference text.
        <ModuleDataEntryReadonlyCell value={entry.refId ?? ""} />
      ),
    },
    responsibilityCenterCode: {
      header: columnLabels.responsibilityCenterCode,
      id: "responsibilityCenterCode",
      preserveWidth: true,
      width: columnWidths.responsibilityCenterCode,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => {
        const selectedCenter = responsibilityCenterOptions.find(
          (option) => option.name === entry.responsibilityCenter || option.value === entry.responsibilityCenter || option.label === entry.responsibilityCenter,
        );
        return <ModuleDataEntryReadonlyCell value={selectedCenter?.label ?? entry.responsibilityCenter ?? ""} />;
      },
    },
    responsibilityCenter: {
      header: columnLabels.responsibilityCenter,
      id: "responsibilityCenter",
      preserveWidth: true,
      width: columnWidths.responsibilityCenter,
      widthClassName: "w-[15rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell value={entry.responsibilityCenter ?? ""} />,
    },
    vatType: {
      header: columnLabels.vatType,
      id: "vatType",
      preserveWidth: true,
      width: columnWidths.vatType,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => (
        <AppAdvancedDropdown
          className={moduleDataEntryDropdownClassName}
          isClearable
          menuMinWidth={360}
          options={vatOptions ?? []}
          placeholder=""
          searchPlaceholder="Search VAT Type"
          readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
          value={isGeneratedVatEntry(entry) ? getVatTaxOptionValue(taxCodes, entry.vatTypeId, entry.vatType || entry.taxDetails?.vatCode || "") : ""}
          onOpen={onTaxLookupOpen}
          onChange={(value) => onUpdateEntry(entry.id, "vatType", String(value ?? ""))}
        />
      ),
    },
    atcCode: {
      header: columnLabels.atcCode,
      id: "atcCode",
      preserveWidth: true,
      width: columnWidths.atcCode,
      widthClassName: "w-[12rem]",
      renderCell: (entry) => (
        <AppAdvancedDropdown
          className={moduleDataEntryDropdownClassName}
          isClearable
          optionViewToggle
          options={ewtOptions ?? []}
          placeholder=""
          searchPlaceholder="Search tax name, code, rate, or description"
          readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
          value={getEwtTaxOptionValue(taxCodes, entry.atcId, entry.atcCode || entry.taxDetails?.atcCode || "")}
          onOpen={onTaxLookupOpen}
          onChange={(value) => {
            const selectedTax = getEwtTaxSelection(taxCodes, String(value ?? ""));
            onUpdateEntryFields(entry.id, {
              atcCode: selectedTax?.officialAtcCode || selectedTax?.atc || selectedTax?.taxCode || "",
              atcId: selectedTax?.id,
            });
          }}
        />
      ),
    },
  };
}

export function createDisbursementExpenseEntryColumns({
  accountingColumns,
  canAddDisbursementType,
  canAddResponsibilityCenter,
  ewtOptions,
  disbursementAccounts,
  expenseColumnLabels,
  expenseColumnWidths,
  fundName,
  isCashAdvanceFlow = false,
  isReadonly,
  lineErrors = {},
  onAddDisbursementType,
  onAddResponsibilityCenter,
  onDisbursementTypeLookupOpen,
  onResponsibilityCenterLookupOpen,
  onTaxLookupOpen,
  responsibilityCenterOptions,
  taxCodes,
  updateExpenseEntryFields,
  vatOptions,
}: DisbursementExpenseEntryColumnsParams): Record<ExpenseEntryColumnId, ModuleDataEntryColumn<DisbursementLineEntry>> {
  return {
    partyCode: {
      ...accountingColumns.partyCode,
      header: expenseColumnLabels.partyCode,
      id: "partyCode",
      preserveWidth: true,
      width: expenseColumnWidths.partyCode,
    },
    partyName: {
      ...accountingColumns.partyName,
      header: expenseColumnLabels.partyName,
      id: "partyName",
      width: expenseColumnWidths.partyName,
    },
    disbursementType: {
      header: expenseColumnLabels.disbursementType,
      id: "disbursementType",
      width: expenseColumnWidths.disbursementType,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => {
        // Copied Cash Advance rows: read-only, showing the row's Account Title.
        if (isCashAdvanceFlow && isCashAdvanceSettlementEntry(entry)) {
          return <ModuleDataEntryReadonlyCell value={entry.accountName || entry.disbursementType || ""} />;
        }
        // Fund establishment/increase: the line pays the Fund Account, so it shows the Fund Name (display only).
        if (fundName) return <ModuleDataEntryReadonlyCell value={fundName} />;
        const isInvalid = Boolean(
          lineErrors[entry.id]?.expenseType ||
          lineErrors[entry.id]?.accountName ||
          lineErrors[entry.id]?.accountCode,
        );

        return (
          <ChartAccountDropdown
            accounts={disbursementAccounts}
            showAccountTypeFallback={false}
            accountCode={entry.accountCode}
            ariaInvalid={isInvalid}
            value={entry.disbursementType || entry.accountName}
            valueField="accountName"
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            isClearable
            addAction={
              canAddDisbursementType && !isReadonly && !isPaymentVoucherSourceLockedEntry(entry)
                ? {
                    label: "Add Disbursement Type",
                    onClick: onAddDisbursementType,
                  }
                : undefined
            }
            className={`${moduleDataEntryDropdownClassName} ${isInvalid ? "[&_.app-advanced-dropdown-control]:bg-coralpink/10 [&_.app-advanced-dropdown-control]:ring-2 [&_.app-advanced-dropdown-control]:ring-inset [&_.app-advanced-dropdown-control]:ring-coralpink/50" : ""}`}
            placeholder=""
            searchPlaceholder="Search Disbursement Type"
            onOpen={onDisbursementTypeLookupOpen}
            onChange={() => undefined}
            onSelectAccount={(account) =>
              updateExpenseEntryFields(entry.id, {
                accountCode: account?.accountNumber ?? "",
                accountName: account?.accountTitle || account?.description || account?.accountName || "",
                disbursementType: account?.accountName ?? "",
                ...(!account ? { particulars: "", remarks: "" } : {}),
              })
            }
          />
        );
      },
    },
    amount: {
      header: expenseColumnLabels.amount,
      id: "amount",
      preserveWidth: true,
      width: expenseColumnWidths.amount,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => {
        const isInvalid = Boolean(
          lineErrors[entry.id]?.amount ||
          lineErrors[entry.id]?.debit ||
          lineErrors[entry.id]?.credit,
        );

        return (
          <ModuleDataEntryMoneyCell
            id={context.fieldId}
            name={context.fieldName}
            value={entry.taxDetails.atcTreatment === "Gross Up" ? entry.taxDetails.amount : entry.taxDetails.grossAmount}
            placeholder=""
            isInvalid={isInvalid}
            readOnly={isReadonly || (isPaymentVoucherSourceLockedEntry(entry) && !isAmountEditableSourceEntry(entry))}
            onChange={(value) => {
              const numValue = parseMoneyNumberInput(value);
              const taxDetails = syncTaxDetailsAmount(entry.taxDetails, numValue, entry.taxRate);
              updateExpenseEntryFields(entry.id, {
                credit: 0,
                debit: taxDetails.grossAmount,
                taxDetails,
              });
            }}
          />
        );
      },
    },
    checkNo: {
      ...accountingColumns.checkNo,
      header: expenseColumnLabels.checkNo,
      id: "checkNo",
      width: expenseColumnWidths.checkNo,
    },
    checkStatus: {
      ...accountingColumns.checkStatus,
      header: expenseColumnLabels.checkStatus,
      id: "checkStatus",
      width: expenseColumnWidths.checkStatus,
    },
    checkDate: {
      ...accountingColumns.checkDate,
      header: expenseColumnLabels.checkDate,
      id: "checkDate",
      width: expenseColumnWidths.checkDate,
    },
    // Gross Amount is computed from the entered Amount by the EWT treatment (equal under Inclusive, grossed up under Gross Up).
    grossAmount: {
      header: expenseColumnLabels.grossAmount,
      id: "grossAmount",
      preserveWidth: true,
      width: expenseColumnWidths.grossAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.grossAmount)} />,
    },
    netAmount: {
      header: expenseColumnLabels.netAmount,
      id: "netAmount",
      preserveWidth: true,
      width: expenseColumnWidths.netAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.netAmount)} />,
    },
    vatCode: {
      header: expenseColumnLabels.vatCode,
      id: "vatCode",
      width: expenseColumnWidths.vatCode,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.vatCode || lineErrors[entry.id]?.vatType);

        return (
          <AppAdvancedDropdown
            ariaInvalid={isInvalid}
            value={getVatTaxOptionValue(taxCodes, entry.vatTypeId, entry.taxDetails.vatCode)}
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            isClearable
            options={vatOptions}
            menuMinWidth={360}
            placeholder=""
            searchPlaceholder="Search VAT Code"
            className={moduleDataEntryDropdownClassName}
            onOpen={onTaxLookupOpen}
            onChange={(value) => {
              const selectedTax = getVatTaxSelection(taxCodes, String(value ?? ""));
              const nextVatCode = selectedTax?.taxCode ?? "";
              const nextTaxRate = selectedTax ? `${getVatPercentFromRate(selectedTax.taxRate)}%` : "0%";
              const nextVatPercent = getVatPercentFromRate(nextTaxRate);
              const nextTaxDetails = syncTaxDetailsAmount(
                {
                  ...entry.taxDetails,
                  vatCode: nextVatCode,
                  vatPercent: nextVatPercent,
                },
                entry.taxDetails.atcTreatment === "Gross Up" ? entry.taxDetails.amount : entry.taxDetails.grossAmount,
                nextTaxRate,
              );

              updateExpenseEntryFields(entry.id, {
                debit: nextTaxDetails.grossAmount,
                taxDetails: nextTaxDetails,
                taxRate: nextTaxRate,
                vatType: nextVatCode,
                vatTypeId: selectedTax?.id,
              });
            }}
          />
        );
      },
    },
    vatPercent: {
      header: expenseColumnLabels.vatPercent,
      id: "vatPercent",
      preserveWidth: true,
      width: expenseColumnWidths.vatPercent,
      widthClassName: "w-[8rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell align="right" value={`${formatAmount(entry.taxDetails.vatPercent)}%`} />
      ),
    },
    vatAmount: {
      header: expenseColumnLabels.vatAmount,
      id: "vatAmount",
      preserveWidth: true,
      width: expenseColumnWidths.vatAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.vatAmount)} />,
    },
    atcCode: {
      header: expenseColumnLabels.atcCode,
      id: "atcCode",
      width: expenseColumnWidths.atcCode,
      widthClassName: "w-[12rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.atcCode);

        return (
          <AppAdvancedDropdown
            ariaInvalid={isInvalid}
            value={getEwtTaxOptionValue(taxCodes, entry.atcId, entry.atcCode || entry.taxDetails?.atcCode)}
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            disabled={!entry.taxDetails.atcTreatment || entry.taxDetails.atcTreatment === "None"}
            isClearable
            options={ewtOptions}
            optionViewToggle
            placeholder=""
            searchPlaceholder="Search tax name, code, rate, or description"
            className={moduleDataEntryDropdownClassName}
            onOpen={onTaxLookupOpen}
            onChange={(value) => {
              const selectedTax = getEwtTaxSelection(taxCodes, String(value ?? ""));
              const nextEwtCode = selectedTax?.officialAtcCode || selectedTax?.atc || selectedTax?.taxCode || "";
              const nextEwtPercent = selectedTax ? parsePercentage(selectedTax.taxRate) : 0;
              const nextTaxDetails = syncTaxDetailsAmount(
                {
                  ...entry.taxDetails,
                  atcCode: nextEwtCode,
                  atcPercent: nextEwtPercent,
                },
                entry.taxDetails.atcTreatment === "Gross Up" ? entry.taxDetails.amount : entry.taxDetails.grossAmount,
                entry.taxRate,
              );

              updateExpenseEntryFields(entry.id, {
                debit: nextTaxDetails.grossAmount,
                atcCode: nextEwtCode,
                atcId: selectedTax?.id,
                taxDetails: nextTaxDetails,
              });
            }}
          />
        );
      },
    },
    atcPercent: {
      header: expenseColumnLabels.atcPercent,
      id: "atcPercent",
      preserveWidth: true,
      width: expenseColumnWidths.atcPercent,
      widthClassName: "w-[8rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell align="right" value={`${formatAmount(entry.taxDetails.atcPercent)}%`} />
      ),
    },
    atcTreatment: {
      header: expenseColumnLabels.atcTreatment,
      id: "atcTreatment",
      width: expenseColumnWidths.atcTreatment,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => (
        <AppAdvancedDropdown
          value={entry.taxDetails.atcTreatment === "None" ? "" : entry.taxDetails.atcTreatment ?? ""}
          readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
          options={AtcTreatmentSelectionOptions}
          isSearchable={false}
          menuMinWidth={140}
          placeholder=""
          className={moduleDataEntryDropdownClassName}
          onChange={(value) => {
            const enteredAmount = entry.taxDetails.atcTreatment === "Gross Up" ? entry.taxDetails.amount : entry.taxDetails.grossAmount;
            const taxDetails = syncTaxDetailsAmount(
              {
                ...entry.taxDetails,
                atcTreatment: (value || "None") as DisbursementLineEntry["taxDetails"]["atcTreatment"],
                ...(value ? {} : { atcCode: "", atcPercent: 0 }),
              },
              enteredAmount,
              entry.taxRate,
            );
            updateExpenseEntryFields(entry.id, {
              debit: taxDetails.grossAmount,
              taxDetails,
              ...(value ? {} : { atcCode: "", atcId: undefined }),
            });
          }}
        />
      ),
    },
    atcAmount: {
      header: expenseColumnLabels.atcAmount,
      id: "atcAmount",
      preserveWidth: true,
      width: expenseColumnWidths.atcAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.atcAmount)} />,
    },
    disburseAmount: {
      header: expenseColumnLabels.disburseAmount,
      id: "disburseAmount",
      width: expenseColumnWidths.disburseAmount,
      widthClassName: "w-[10rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.amount)} />,
    },
    particulars: {
      ...accountingColumns.particulars,
      header: expenseColumnLabels.particulars,
      id: "particulars",
      width: expenseColumnWidths.particulars,
      // Copied Cash Advance release/reimbursement rows keep Particulars editable.
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          value={entry.particulars ?? entry.remarks ?? ""}
          isReadonly={isReadonly}
          dialogTitle="Particulars"
          placeholder=""
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => updateExpenseEntryFields(entry.id, { particulars: value })}
        />
      ),
    },
    responsibilityCenterCode: {
      header: expenseColumnLabels.responsibilityCenterCode,
      id: "responsibilityCenterCode",
      width: expenseColumnWidths.responsibilityCenterCode,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => {
        const selectedCenter = responsibilityCenterOptions.find((option) => option.value === entry.responsibilityCenter);
        return <ModuleDataEntryReadonlyCell value={selectedCenter?.selectedDetails ?? ""} />;
      },
    },
    responsibilityCenter: {
      header: expenseColumnLabels.responsibilityCenter,
      id: "responsibilityCenter",
      width: expenseColumnWidths.responsibilityCenter,
      widthClassName: "w-[15rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.responsibilityCenter);

        return (
          <AppAdvancedDropdown
            addAction={
              canAddResponsibilityCenter && !isReadonly && !isPaymentVoucherSourceLockedEntry(entry)
                ? {
                    label: "Add Responsibility Center",
                    onClick: () => onAddResponsibilityCenter(entry.id),
                  }
                : undefined
            }
            ariaInvalid={isInvalid}
            className={moduleDataEntryDropdownClassName}
            isClearable
            options={responsibilityCenterOptions}
            placeholder=""
            searchPlaceholder="Search Responsibility Center"
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            value={entry.responsibilityCenter ?? ""}
            onOpen={onResponsibilityCenterLookupOpen}
            onChange={(value) =>
              updateExpenseEntryFields(entry.id, {
                responsibilityCenter: String(value ?? ""),
              })
            }
          />
        );
      },
    },
    refId: {
      ...accountingColumns.refId,
      header: expenseColumnLabels.refId,
      id: "refId",
      width: expenseColumnWidths.refId,
    },
  };
}
