import { isPettyCashReplenishmentCopiedEntry } from "@gr8books/books/data/cash-disbursement/shared/PaymentVoucherCopyFromData";
import { CashVoucherAccountingPartyFallbackValuePrefix } from "@gr8books/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { parseMoneyNumberInput } from "@gr8books/shared/utils/money.util";
import { syncTaxDetailsAmount } from "@gr8books/books/data/cash-disbursement/cash-voucher/CashVoucherData";
import {
  getPartyDefaultEwtCode,
  getPartyDefaultVatCode,
  getPartyDefaultVatTaxId,
} from "@gr8books/shared/data/tax/PartyTaxDefaultsData";
import {
  isGeneratedEwtEntry,
  isGeneratedVatEntry,
} from "@gr8books/books/data/cash-disbursement/cash-voucher/CashVoucherAccountingEntryData";
import { isPaymentVoucherCopiedApvEntry } from "@gr8books/books/data/cash-disbursement/shared/PaymentVoucherCopyFromData";
import type {
  CashVoucherAccountingEntryColumnsParams,
  CashVoucherExpenseEntryColumnsParams,
} from "@gr8books/books/types/cash-disbursement/cash-voucher/CashVoucherDataEntryTypes";
import type { CashVoucherAccountingColumnId, CashVoucherLineEntry, CashVoucherDetailColumnId } from "@gr8books/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { AppAdvancedDropdown } from "@gr8books/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@gr8books/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import type { ModuleDataEntryColumn } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryInputCell } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { moduleDataEntryDropdownClassName } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell";
import {
  findEwtTaxId,
  getEwtPercentFromCode,
  getEwtTaxOptionValue,
  getEwtTaxSelection,
  getVatPercentFromRate,
  getVatRateFromCode,
  getVatTaxOptionValue,
  getVatTaxSelection,
  parsePercentage,
} from "@gr8books/shared/data/tax/TaxData";
import { formatAmount } from "@gr8books/shared/utils/currency.util";

export function createCashVoucherAccountingEntryColumns({
  canAddPartyName,
  chartAccounts,
  columnLabels,
  columnWidths,
  ewtOptions,
  isReadonly,
  onAddPartyName,
  onAccountTitleLookupOpen,
  onTaxLookupOpen,
  onUpdateEntry,
  onUpdateEntryFields,
  partyOptions,
  taxCodes,
  vatOptions,
  responsibilityCenterOptions,
}: CashVoucherAccountingEntryColumnsParams): Record<CashVoucherAccountingColumnId, ModuleDataEntryColumn<CashVoucherLineEntry>> {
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
      renderCell: (entry) => (
        <ChartAccountDropdown
          accounts={chartAccounts}
          accountCode={entry.accountCode}
          value={entry.accountName}
          valueField="accountName"
          readOnly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
          isClearable
          className={moduleDataEntryDropdownClassName}
          placeholder=""
          searchPlaceholder="Search Account Title"
          onOpen={onAccountTitleLookupOpen}
          onChange={() => undefined}
          onSelectAccount={(account) =>
            onUpdateEntryFields(entry.id, {
              accountCode: account?.accountNumber ?? "",
              accountName: account?.accountName ?? "",
              ...(account ? {} : { disbursementType: "" }),
            })
          }
        />
      ),
    },
    debit: {
      header: columnLabels.debit,
      id: "debit",
      preserveWidth: true,
      width: columnWidths.debit,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell align="right" value={Number(entry.debit ?? 0) !== 0 ? formatAmount(entry.debit) : null} />
      ),
    },
    credit: {
      header: columnLabels.credit,
      id: "credit",
      preserveWidth: true,
      width: columnWidths.credit,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell align="right" value={Number(entry.credit ?? 0) !== 0 ? formatAmount(entry.credit) : null} />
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
          isReadonly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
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
          (option) => option.name.toLowerCase() === partyName.toLowerCase() || (entry.partyCode && option.value === entry.partyCode),
        );
        const dropdownValue = selectedOption ? selectedOption.value : partyName ? `${CashVoucherAccountingPartyFallbackValuePrefix}${partyName}` : "";

        return (
          <AppAdvancedDropdown
            addAction={
              canAddPartyName && !isReadonly && !isPettyCashReplenishmentCopiedEntry(entry)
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
            readOnly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
            value={dropdownValue}
            onChange={(value) => {
              const selectedParty = partyOptions.find((option) => option.value === value);
              if (isPaymentVoucherCopiedApvEntry(entry)) {
                onUpdateEntryFields(entry.id, {
                  partyCode: selectedParty?.value.startsWith(CashVoucherAccountingPartyFallbackValuePrefix) ? "" : (selectedParty?.label ?? ""),
                  partyName: selectedParty?.name ?? "",
                });
                return;
              }
              const vatCode = getPartyDefaultVatCode(selectedParty, taxCodes);
              const vatTypeId = getPartyDefaultVatTaxId(selectedParty, taxCodes);
              const ewtCode = getPartyDefaultEwtCode(selectedParty, taxCodes);
              const nextTaxRate = vatCode ? getVatRateFromCode(vatCode, taxCodes) : "0%";
              const vatPercent = vatCode ? getVatPercentFromRate(getVatRateFromCode(vatCode, taxCodes)) : 0;
              const atcId = findEwtTaxId(taxCodes, ewtCode, selectedParty?.defaultPurchaseEwtTaxSourceKey);
              const atcTax = taxCodes.find((tax) => tax.id === atcId);
              const ewtPercent = atcTax ? parsePercentage(atcTax.taxRate) : ewtCode ? getEwtPercentFromCode(ewtCode, taxCodes) : 0;
              const taxDetails = syncTaxDetailsAmount(
                {
                  ...entry.taxDetails,
                  vatCode,
                  vatType: vatCode,
                  vatPercent,
                  ewtCode,
                  ewtPercent,
                },
                parseMoneyNumberInput(entry.taxDetails?.grossAmount ?? entry.debit ?? entry.credit),
                nextTaxRate,
              );

              onUpdateEntryFields(entry.id, {
                partyCode: selectedParty?.value.startsWith(CashVoucherAccountingPartyFallbackValuePrefix) ? "" : (selectedParty?.label ?? ""),
                partyName: selectedParty?.name ?? "",
                ewtCode,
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
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          value={entry.refId ?? ""}
          placeholder=""
          onChange={(value) => onUpdateEntry(entry.id, "refId", value)}
          readOnly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
        />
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
          readOnly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
          value={isGeneratedVatEntry(entry) ? getVatTaxOptionValue(taxCodes, entry.vatTypeId, entry.vatType ?? entry.taxDetails?.vatCode ?? "") : ""}
          onOpen={onTaxLookupOpen}
          onChange={(value) => {
            const selectedTax = getVatTaxSelection(taxCodes, String(value ?? ""));
            const vatCode = selectedTax?.taxCode ?? "";
            onUpdateEntryFields(entry.id, {
              taxDetails: { ...entry.taxDetails, vatCode, vatType: vatCode },
              vatType: vatCode,
              vatTypeId: selectedTax?.id,
            });
          }}
        />
      ),
    },
    ewtCode: {
      header: columnLabels.ewtCode,
      id: "ewtCode",
      preserveWidth: true,
      width: columnWidths.ewtCode,
      widthClassName: "w-[12rem]",
      renderCell: (entry) => (
        <AppAdvancedDropdown
          className={moduleDataEntryDropdownClassName}
          isClearable
          optionViewToggle
          options={ewtOptions ?? []}
          placeholder=""
          searchPlaceholder="Search tax name, code, rate, or description"
          readOnly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
          value={isGeneratedEwtEntry(entry) ? getEwtTaxOptionValue(taxCodes, entry.atcId, entry.ewtCode ?? entry.taxDetails?.ewtCode ?? "") : ""}
          onOpen={onTaxLookupOpen}
          onChange={(value) => {
            const selectedTax = getEwtTaxSelection(taxCodes, String(value ?? ""));
            onUpdateEntryFields(entry.id, {
              ewtCode: selectedTax?.officialAtcCode || selectedTax?.atc || selectedTax?.taxCode || "",
              atcId: selectedTax?.id,
            });
          }}
        />
      ),
    },
  };
}

export function createCashVoucherExpenseEntryColumns({
  accountingColumns,
  canAddDisbursementType,
  canAddResponsibilityCenter,
  ewtOptions,
  disbursementAccounts,
  expenseColumnLabels,
  expenseColumnWidths,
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
}: CashVoucherExpenseEntryColumnsParams): Record<CashVoucherDetailColumnId, ModuleDataEntryColumn<CashVoucherLineEntry>> {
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
        const isInvalid = Boolean(
          lineErrors[entry.id]?.disbursementType || lineErrors[entry.id]?.accountName || lineErrors[entry.id]?.accountCode,
        );

        return (
          <ChartAccountDropdown
            accounts={disbursementAccounts}
            showAccountTypeFallback={false}
            accountCode={entry.accountCode}
            ariaInvalid={isInvalid}
            value={entry.disbursementType || entry.accountName}
            valueField="accountName"
            readOnly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
            isClearable
            addAction={
              canAddDisbursementType && !isReadonly && !isPettyCashReplenishmentCopiedEntry(entry)
                ? {
                    label: "Add Disbursement Type",
                    onClick: onAddDisbursementType,
                  }
                : undefined
            }
            className={moduleDataEntryDropdownClassName}
            placeholder=""
            searchPlaceholder="Search Disbursement Type"
            onOpen={onDisbursementTypeLookupOpen}
            onChange={() => undefined}
            onSelectAccount={(account) =>
              updateExpenseEntryFields(entry.id, {
                accountCode: account?.accountNumber ?? "",
                accountName: account?.accountTitle || account?.description || account?.accountName || "",
                disbursementType: account?.accountName ?? "",
                disbursementTypeId: account?.maintenanceTypeId ?? "",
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
        const isInvalid = Boolean(lineErrors[entry.id]?.amount || lineErrors[entry.id]?.debit || lineErrors[entry.id]?.credit);

        return (
          <ModuleDataEntryMoneyCell
            id={context.fieldId}
            name={context.fieldName}
            value={entry.taxDetails.grossAmount}
            placeholder=""
            isInvalid={isInvalid}
            readOnly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
            onChange={(value) => {
              const numValue = parseMoneyNumberInput(value);
              updateExpenseEntryFields(entry.id, {
                credit: 0,
                debit: numValue,
                taxDetails: syncTaxDetailsAmount(entry.taxDetails, numValue, entry.taxRate),
              });
            }}
          />
        );
      },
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
            readOnly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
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
                entry.taxDetails.grossAmount,
                nextTaxRate,
              );

              updateExpenseEntryFields(entry.id, {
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
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={`${formatAmount(entry.taxDetails.vatPercent)}%`} />,
    },
    vatAmount: {
      header: expenseColumnLabels.vatAmount,
      id: "vatAmount",
      preserveWidth: true,
      width: expenseColumnWidths.vatAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.vatAmount)} />,
    },
    ewtCode: {
      header: expenseColumnLabels.ewtCode,
      id: "ewtCode",
      width: expenseColumnWidths.ewtCode,
      widthClassName: "w-[12rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.ewtCode || lineErrors[entry.id]?.atcCode);

        return (
          <AppAdvancedDropdown
            ariaInvalid={isInvalid}
            value={getEwtTaxOptionValue(taxCodes, entry.atcId, entry.taxDetails.ewtCode)}
            readOnly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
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
                  ewtCode: nextEwtCode,
                  ewtPercent: nextEwtPercent,
                },
                entry.taxDetails.grossAmount,
                entry.taxRate,
              );

              updateExpenseEntryFields(entry.id, {
                ewtCode: nextEwtCode,
                atcId: selectedTax?.id,
                taxDetails: nextTaxDetails,
              });
            }}
          />
        );
      },
    },
    ewtPercent: {
      header: expenseColumnLabels.ewtPercent,
      id: "ewtPercent",
      preserveWidth: true,
      width: expenseColumnWidths.ewtPercent,
      widthClassName: "w-[8rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={`${formatAmount(entry.taxDetails.ewtPercent)}%`} />,
    },
    ewtAmount: {
      header: expenseColumnLabels.ewtAmount,
      id: "ewtAmount",
      preserveWidth: true,
      width: expenseColumnWidths.ewtAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.ewtAmount)} />,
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
              canAddResponsibilityCenter && !isReadonly && !isPettyCashReplenishmentCopiedEntry(entry)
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
            readOnly={isReadonly || isPettyCashReplenishmentCopiedEntry(entry)}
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
