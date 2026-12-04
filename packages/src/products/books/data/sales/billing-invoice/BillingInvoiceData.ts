import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { resolveDeliveryReceiptPartyAddresses } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type {
  BillingInvoiceAccountEntry,
  BillingInvoiceFormValues,
  BillingInvoiceLineEntry,
  BillingInvoiceRecord,
  BillingInvoiceStatus,
  BillingInvoiceTotals,
} from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";

export const BillingInvoiceCurrencyOptions = [
  { name: "PHP", value: "PHP" },
  { name: "USD", value: "USD" },
];

export const BillingInvoiceStatusOptions = [
  { name: "Draft", value: "Draft" },
  { name: "Active", value: "Active" },
  { name: "Pending", value: "Pending" },
  { name: "Posted", value: "Posted" },
  { name: "Disapproved", value: "Disapproved" },
  { name: "Closed", value: "Closed" },
  { name: "Cancelled", value: "Cancelled" },
];

export const BillingInvoiceVatTypeOptions = [
  { name: "VAT (12%)", value: "VAT (12%)" },
  { name: "Zero-rated", value: "Zero-rated" },
  { name: "VAT Exempt", value: "VAT Exempt" },
];

export const BillingInvoiceBooleanOptions = [
  { name: "True", value: "True" },
  { name: "False", value: "False" },
];

export const BillingInvoiceTaxTypeOptions = [
  { name: "0.00", value: "0.00" },
  { name: "1.00", value: "1.00" },
  { name: "2.00", value: "2.00" },
  { name: "5.00", value: "5.00" },
];

export function createBlankBillingInvoiceLineEntry(overrides: Partial<BillingInvoiceLineEntry> = {}): BillingInvoiceLineEntry {
  return {
    id: `bi-line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    itemNo: "",
    itemName: "",
    description: "",
    particulars: "",
    amount: "0.00",
    quantity: "0.00",
    netAmount: "0.00",
    vatAmount: "0.00",
    wvatAmount: "0.00",
    ewtAmount: "0.00",
    discountPercent: "",
    discountAmount: "0.00",
    grossAfterDiscount: "0.00",
    netOfVatAmount: "0.00",
    grossAmount: "0.00",
    vatType: "VAT (12%)",
    vatable: "True",
    vatInclusive: "True",
    withWvat: "False",
    wvatType: "0.00",
    withEwt: "False",
    ewtType: "0.00",
    responsibilityCenter: "",
    ...overrides,
  };
}

export function createBlankBillingInvoiceAccountEntry(overrides: Partial<BillingInvoiceAccountEntry> = {}): BillingInvoiceAccountEntry {
  return {
    id: `bi-account-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    accountCode: "",
    accountTitle: "",
    particulars: "",
    debit: "0.00",
    credit: "0.00",
    vatType: "",
    atcCode: "",
    partyCode: "",
    partyName: "",
    responsibilityCenter: "",
    refNo: "",
    ...overrides,
  };
}

export function createBillingInvoiceFormValues(): BillingInvoiceFormValues {
  const today = new Date().toISOString().slice(0, 10);

  return {
    accountEntries: [createBlankBillingInvoiceAccountEntry(), createBlankBillingInvoiceAccountEntry()],
    attachments: [],
    code: "",
    name: "",
    address: "",
    billToCode: "",
    billToName: "",
    currency: "PHP",
    exchangeRate: "1.0000",
    contactNo: "",
    contactPerson: "",
    remarks: "",
    terms: "",
    dueDate: today,
    drNo: "",
    resCenter: "",
    description: "",
    defaultAccount: "Accounts Receivable - Trade",
    teamAssigned: "",
    startDate: today,
    expirationDate: today,
    chargeWeight: "",
    actualWeight: "",
    cargoDescription: "",
    noPackages: "",
    noContainers: "",
    destinationPort: "",
    clearancePort: "",
    netAmount: "0.00",
    vatAmount: "0.00",
    wvatAmount: "0.00",
    ewtAmount: "0.00",
    discountAmount: "0.00",
    grossAmount: "0.00",
    salesAssociate: "",
    residentCustomerCode: "",
    residentCustomerName: "",
    recoupment: "0.00",
    donation: "0.00",
    partnersClientCode: "",
    partnersClientName: "",
    transactionNo: "",
    documentDate: today,
    sjNo: "",
    soNo: "",
    poNo: "",
    invoiceNo: "",
    referenceNo: "",
    businessStyle: "",
    status: "Draft",
    projectRef: "",
    projectName: "",
    ourReference: "",
    clientReference: "",
    entryDate: "",
    shipperConsignee: "",
    entryNumber: "",
    mawbNo: "",
    blHawbNo: "",
    carrierFlight: "",
    etsEtd: "",
    eta: "",
    originPort: "",
    lineEntries: [createBlankBillingInvoiceLineEntry()],
  };
}

export function createBillingInvoiceFormValuesFromRecord(record: BillingInvoiceRecord): BillingInvoiceFormValues {
  if (record.formValues) {
    return {
      ...createBillingInvoiceFormValues(),
      ...record.formValues,
      accountEntries: record.formValues.accountEntries?.map((entry) => ({ ...entry })) ?? createBillingInvoiceFormValues().accountEntries,
      lineEntries: record.formValues.lineEntries.map((entry) => ({
        ...createBlankBillingInvoiceLineEntry(),
        ...entry,
      })),
    };
  }

  return {
    ...createBillingInvoiceFormValues(),
    code: record.customerCode,
    name: record.customerName,
    billToName: record.customerName,
    documentDate: record.documentDate,
    drNo: record.referenceNo,
    grossAmount: record.amount.toFixed(2),
    invoiceNo: record.invoiceNo,
    netAmount: record.amount.toFixed(2),
    referenceNo: record.referenceNo,
    status: record.status,
    transactionNo: record.transactionNo,
    lineEntries: [
      createBlankBillingInvoiceLineEntry({
        description: "Professional services",
        itemName: "Professional services",
        grossAmount: record.amount.toFixed(2),
        netAmount: record.amount.toFixed(2),
        particulars: record.referenceNo,
      }),
    ],
  };
}

export function createBillingInvoiceRecordFromForm(
  values: BillingInvoiceFormValues,
  existingRecord?: BillingInvoiceRecord,
): BillingInvoiceRecord {
  const totals = calculateBillingInvoiceTotals(values.lineEntries);
  const amount = totals.grossAmount || parseMoneyNumberInput(values.grossAmount);

  return {
    id: existingRecord?.id ?? `bi-${Date.now()}`,
    amount,
    customerCode: values.code,
    customerName: values.name,
    documentDate: values.documentDate,
    formValues: {
      ...values,
      accountEntries: values.accountEntries.map((entry) => ({ ...entry })),
      lineEntries: values.lineEntries.map((entry) => ({ ...entry })),
    },
    invoiceNo: values.invoiceNo || values.transactionNo,
    referenceNo: values.referenceNo || values.drNo || values.poNo || values.soNo,
    status: normalizeBillingInvoiceStatus(values.status),
    transactionNo: values.transactionNo,
  };
}

export function calculateBillingInvoiceTotals(entries: BillingInvoiceLineEntry[]): BillingInvoiceTotals {
  return entries.reduce(
    (summary, entry) => ({
      discountAmount: summary.discountAmount + parseMoneyNumberInput(entry.discountAmount),
      ewtAmount: summary.ewtAmount + parseMoneyNumberInput(entry.ewtAmount),
      grossAmount: summary.grossAmount + parseMoneyNumberInput(entry.grossAmount),
      netAmount: summary.netAmount + parseMoneyNumberInput(entry.netAmount),
      vatAmount: summary.vatAmount + parseMoneyNumberInput(entry.vatAmount),
      wvatAmount: summary.wvatAmount + parseMoneyNumberInput(entry.wvatAmount),
    }),
    {
      discountAmount: 0,
      ewtAmount: 0,
      grossAmount: 0,
      netAmount: 0,
      vatAmount: 0,
      wvatAmount: 0,
    },
  );
}

export type BillingInvoiceAccount = { accountCode: string; accountTitle: string };

/** Chart accounts for the Billing Invoice journal, resolved from master data. */
export type BillingInvoiceAccountContext = {
  accountsReceivable?: BillingInvoiceAccount;
  outputVat?: BillingInvoiceAccount;
  salesDiscount?: BillingInvoiceAccount;
  revenueAccountFor?: (line: BillingInvoiceLineEntry) => BillingInvoiceAccount | undefined;
};

const BillingInvoiceRevenueEntryId = "service-revenue";

function roundBillingInvoiceMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getBillingInvoiceLineRevenue(line: BillingInvoiceLineEntry) {
  return Math.max(
    0,
    parseMoneyNumberInput(line.grossAmount) + parseMoneyNumberInput(line.discountAmount) - parseMoneyNumberInput(line.vatAmount),
  );
}

/**
 * Journal rows built from the invoice lines: Dr receivable, Dr sales discount, Cr output VAT, Cr revenue per revenue account.
 * Rows with no amount are left out. A row keeps an account the user picked when master data resolves none.
 */
export function createBillingInvoiceAccountingEntries(
  { code, lineEntries, name, transactionNo }: Pick<BillingInvoiceFormValues, "code" | "lineEntries" | "name" | "transactionNo">,
  context: BillingInvoiceAccountContext = {},
  existingEntries: BillingInvoiceAccountEntry[] = [],
): BillingInvoiceAccountEntry[] {
  const totals = calculateBillingInvoiceTotals(lineEntries);
  const receivableAmount = roundBillingInvoiceMoney(Math.max(0, totals.grossAmount));
  const discountAmount = roundBillingInvoiceMoney(Math.max(0, totals.discountAmount));
  const vatAmount = roundBillingInvoiceMoney(Math.max(0, totals.vatAmount));
  const revenueAmount = roundBillingInvoiceMoney(Math.max(0, receivableAmount + discountAmount - vatAmount));

  // Revenue is split per revenue account; the rounding remainder goes to the largest group.
  const revenueGroups = new Map<string, BillingInvoiceAccount & { amount: number }>();
  for (const line of lineEntries) {
    const amount = getBillingInvoiceLineRevenue(line);
    if (amount <= 0) continue;
    const account = context.revenueAccountFor?.(line);
    const key = account?.accountCode ?? "";
    const group = revenueGroups.get(key) ?? { accountCode: account?.accountCode ?? "", accountTitle: account?.accountTitle ?? "Service Revenue", amount: 0 };
    group.amount += amount;
    revenueGroups.set(key, group);
  }
  const revenueEntries = [...revenueGroups.values()].map((group) => ({ ...group, amount: roundBillingInvoiceMoney(group.amount) }));
  if (revenueEntries.length > 0) {
    const remainder = roundBillingInvoiceMoney(revenueAmount - revenueEntries.reduce((sum, group) => sum + group.amount, 0));
    const largest = revenueEntries.reduce((max, group) => (group.amount > max.amount ? group : max), revenueEntries[0]);
    largest.amount = roundBillingInvoiceMoney(largest.amount + remainder);
  }

  const standardEntries = [
    {
      id: "accounts-receivable",
      accountCode: context.accountsReceivable?.accountCode ?? "",
      accountTitle: context.accountsReceivable?.accountTitle ?? "Accounts Receivable - Trade",
      debit: receivableAmount,
      credit: 0,
    },
    {
      id: "sales-discount",
      accountCode: context.salesDiscount?.accountCode ?? "",
      accountTitle: context.salesDiscount?.accountTitle ?? "Sales Discount",
      debit: discountAmount,
      credit: 0,
    },
    {
      id: "output-tax",
      accountCode: context.outputVat?.accountCode ?? "",
      accountTitle: context.outputVat?.accountTitle ?? "Output VAT",
      debit: 0,
      credit: vatAmount,
    },
    ...revenueEntries.map((group, index) => ({
      id: index === 0 ? BillingInvoiceRevenueEntryId : `${BillingInvoiceRevenueEntryId}:${group.accountCode || index}`,
      accountCode: group.accountCode,
      accountTitle: group.accountTitle,
      debit: 0,
      credit: group.amount,
    })),
  ].filter((entry) => entry.debit > 0 || entry.credit > 0);

  return standardEntries.map((entry) => {
    const previous = existingEntries.find((candidate) => candidate.id === entry.id);
    const keepsPrevious = !entry.accountCode && Boolean(previous?.accountCode.trim());
    return createBlankBillingInvoiceAccountEntry({
      ...previous,
      id: entry.id,
      accountCode: keepsPrevious ? previous!.accountCode : entry.accountCode,
      accountTitle: keepsPrevious ? previous!.accountTitle : entry.accountTitle,
      debit: entry.debit.toFixed(2),
      credit: entry.credit.toFixed(2),
      partyCode: code,
      partyName: name,
      refNo: transactionNo,
    });
  });
}

export function formatBillingInvoiceAmount(amount: number) {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatBillingInvoiceCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    currency: "PHP",
    style: "currency",
  }).format(amount);
}

export function formatBillingInvoiceDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function countBillingInvoicesByStatus(records: BillingInvoiceRecord[], status: BillingInvoiceStatus) {
  return records.filter((record) => record.status === status).length;
}

export function isBillingInvoiceActiveStatus(status: BillingInvoiceStatus) {
  return status === "Active" || status === "Posted";
}

export function formatBillingInvoicePercentage(value: number, total: number) {
  if (total === 0) {
    return "0.00% of total";
  }

  return `${((value / total) * 100).toFixed(2)}% of total`;
}

export function billingInvoiceEntryHasData(entry: BillingInvoiceLineEntry) {
  return (
    entry.description.trim() !== "" ||
    entry.particulars.trim() !== "" ||
    entry.responsibilityCenter.trim() !== "" ||
    parseMoneyNumberInput(entry.amount) > 0 ||
    parseMoneyNumberInput(entry.netAmount) > 0 ||
    parseMoneyNumberInput(entry.grossAmount) > 0
  );
}

export function billingInvoiceEntryIsComplete(entry: BillingInvoiceLineEntry) {
  return entry.description.trim() !== "" && (parseMoneyNumberInput(entry.netAmount) > 0 || parseMoneyNumberInput(entry.grossAmount) > 0);
}

function normalizeBillingInvoiceStatus(value: string): BillingInvoiceStatus {
  const statuses: BillingInvoiceStatus[] = ["Active", "Posted", "Cancelled", "Closed", "Disapproved", "Draft", "Pending"];

  return statuses.includes(value as BillingInvoiceStatus) ? (value as BillingInvoiceStatus) : "Draft";
}

/** Address and contact fields a Billing Invoice takes from the selected customer (billing address first, then default). */
export function createBillingInvoicePartyDetails(
  party?: Pick<PartyInformationRecord, "address" | "addresses" | "contactNo" | "contactPerson"> | null,
): Pick<BillingInvoiceFormValues, "address" | "contactNo" | "contactPerson"> {
  return {
    address: resolveDeliveryReceiptPartyAddresses(party).billingAddress,
    contactPerson: party?.contactPerson.trim() ?? "",
    contactNo: party?.contactNo.trim() ?? "",
  };
}
