import { PurchaseOrderStorageKey } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import type {
  PaymentScheduleItem,
  PurchaseOrderAccountingEntry,
  PurchaseOrderFormValues,
  PurchaseOrderItem,
  PurchaseOrderRecord,
  PurchaseOrderStatus,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";

export const purchaseOrderSeedRecords: PurchaseOrderRecord[] = [
  {
    id: "po-0001",
    partyId: "",
    vceCode: "VCE-001",
    vceName: "North Harbor Office Depot",
    purchaseType: "Goods",
    transNo: "PO-2026-0001",
    documentDate: "2026-07-18",
    prNo: "PR-2026-0001",
    status: "Draft",
    currency: "PHP",
    exchangeRate: 1,
    address: "",
    deliveryAddress: "",
    deliveryLocation: "",
    partialDelivery: false,
    contactNo: "",
    contactPerson: "",
    emailAddress: "",
    deliveryDate: "2026-07-18",
    termsOfPayment: "Net 30",
    remarks: "",
    discountAmount: 0,
    vatAmount: 0,
    projectCode: "",
    projectName: "",
    projectResponsibilityCenterId: "",
    importationNo: "",
    partialPayment: false,
    accountingEntries: createPurchaseOrderAccountingEntries({
      partyCode: "VCE-001",
      partyName: "North Harbor Office Depot",
      refNo: "PO-2026-0001",
    }),
    items: [
      {
        id: "po-0001-item-1",
        itemCode: "ITEM-001",
        barcode: "",
        itemName: "Office supplies",
        lotNo: "",
        itemCategory: "",
        color: "",
        brand: "",
        size: "",
        model: "",
        quantity: 1,
        uom: "PC",
        expiryDate: "",
        freightCost: 0,
        rateDelivery: 0,
        cost: 0,
        vatAmount: 0,
        ewt: "",
        discountAmount: 0,
        discountRate: 0,
        vatable: "False",
        vatInclusive: "False",
        vatType: "",
        responsibilityCenter: "",
        budgetCode: "",
        prQuantity: 0,
        linePrNo: "",
        canvassNo: "",
      },
    ],
  },
];

export const emptyPurchaseOrderItem: PurchaseOrderItem = {
  id: "draft-item",
  itemCode: "",
  barcode: "",
  itemName: "",
  lotNo: "",
  itemCategory: "",
  color: "",
  brand: "",
  size: "",
  model: "",
  quantity: 0,
  uom: "PC",
  expiryDate: "",
  freightCost: 0,
  rateDelivery: 0,
  cost: 0,
  vatAmount: 0,
  ewt: "",
  atcCode: "",
  discountAmount: 0,
  discountRate: 0,
  vatable: "False",
  vatInclusive: "False",
  vatType: "",
  responsibilityCenter: "",
  budgetCode: "",
  prQuantity: 0,
  linePrNo: "",
  canvassNo: "",
};

export function createBlankPurchaseOrderAccountingEntry(): PurchaseOrderAccountingEntry {
  return createPurchaseOrderAccountingEntry();
}

export function createPurchaseOrderFormValues(record?: PurchaseOrderRecord): PurchaseOrderFormValues {
  if (record) {
    const normalizedRecord = normalizePurchaseOrderRecordDefaults(record);

    return {
      ...normalizedRecord,
      accountingEntries: normalizedRecord.accountingEntries.map((entry) => ({
        ...entry,
      })),
      items: normalizedRecord.items.map((item) => normalizePurchaseOrderItemDefaults(item)),
    };
  }

  return {
    partyId: "",
    vceCode: "",
    vceName: "",
    purchaseType: "",
    transNo: "",
    documentDate: new Date().toISOString().slice(0, 10),
    prNo: "",
    purchaseRequestId: "",
    copyFromSource: "",
    status: "Draft",
    vatInclusiveMode: "VAT Inc",
    currency: "PHP",
    exchangeRate: 1,
    address: "",
    deliveryAddress: "",
    deliveryLocation: "",
    partialDelivery: false,
    contactNo: "",
    contactPerson: "",
    emailAddress: "",
    deliveryDate: new Date().toISOString().slice(0, 10),
    termId: "",
    termsOfPayment: "",
    paymentSchedules: [],
    remarks: "",
    discountAmount: 0,
    vatAmount: 0,
    projectCode: "",
    projectName: "",
    importationNo: "",
    partialPayment: false,
    accountingEntries: createPurchaseOrderAccountingEntries(),
    items: [createBlankPurchaseOrderItem()],
    attachments: [],
  };
}

export function createPurchaseOrderRecord(values: PurchaseOrderFormValues, id = createPurchaseOrderId("po")): PurchaseOrderRecord {
  return {
    id,
    ...values,
    status: normalizePurchaseOrderStatus(values.status),
    vatInclusiveMode: values.vatInclusiveMode ?? "VAT Inc",
    paymentSchedules: values.paymentSchedules ?? [],
    accountingEntries: (
      values.accountingEntries ??
      createPurchaseOrderAccountingEntries({
        partyCode: values.vceCode,
        partyName: values.vceName,
        refNo: values.transNo,
      })
    ).map((entry) =>
      createPurchaseOrderAccountingEntry({
        ...entry,
        debit: Number(entry.debit) || 0,
        credit: Number(entry.credit) || 0,
      }),
    ),
    items: values.items.map((item) =>
      recalculatePurchaseOrderItem({
        ...normalizePurchaseOrderItemDefaults(item),
        id: item.id || createPurchaseOrderId("item"),
        quantity: Number(item.quantity) || 0,
        freightCost: Number(item.freightCost) || 0,
        rateDelivery: Number(item.rateDelivery) || 0,
        cost: Number(item.cost) || 0,
        discountRate: Number(item.discountRate) || 0,
        prQuantity: Number(item.prQuantity) || 0,
      }),
    ),
  };
}

function normalizePurchaseOrderItemDefaults(item: Partial<PurchaseOrderItem>): PurchaseOrderItem {
  return recalculatePurchaseOrderItem({
    ...emptyPurchaseOrderItem,
    ...item,
    color: item.color ?? "",
    brand: item.brand ?? "",
    size: item.size ?? "",
    model: item.model ?? "",
    lotNo: item.lotNo ?? "",
    atcCode: item.atcCode ?? "",
    discountRate: Number(item.discountRate) || 0,
    rateDelivery: item.rateDelivery ?? 0,
    linePrNo: item.linePrNo ?? "",
    canvassNo: item.canvassNo ?? "",
  });
}

export function hasPartyTaxInformation(party?: Partial<PartyInformationRecord> | null) {
  if (!party) return false;
  return Boolean(
    (party.defaultPurchaseInputVatTaxSourceKey && party.defaultPurchaseInputVatTaxSourceKey.trim() !== "") ||
    (party.defaultPurchaseEwtTaxSourceKey && party.defaultPurchaseEwtTaxSourceKey.trim() !== "") ||
    (party.defaultPurchaseWvatTaxSourceKey && party.defaultPurchaseWvatTaxSourceKey.trim() !== "") ||
    (party.defaultPurchaseFwtTaxSourceKey && party.defaultPurchaseFwtTaxSourceKey.trim() !== "") ||
    (party.atcCode && party.atcCode.trim() !== "")
  );
}

export function createBlankPurchaseOrderItem(defaults?: Partial<PurchaseOrderItem>): PurchaseOrderItem {
  return {
    ...emptyPurchaseOrderItem,
    vatInclusive: "True",
    ...defaults,
    id: createPurchaseOrderId("item"),
  };
}

export function getPurchaseOrderItemGrossAmount(item: PurchaseOrderItem) {
  return getPurchaseOrderItemAmounts(item).grossAmount;
}

export function getPurchaseOrderItemNetAmount(item: PurchaseOrderItem) {
  return getPurchaseOrderItemAmounts(item).netAmount;
}

export function recalculatePurchaseOrderItem(item: PurchaseOrderItem): PurchaseOrderItem {
  const amounts = getPurchaseOrderItemAmounts(item);

  return {
    ...item,
    discountAmount: amounts.discountAmount,
    vatAmount: amounts.vatAmount,
  };
}

export function getPurchaseOrderItemAmounts(item: PurchaseOrderItem) {
  const price = Number(item.cost) || 0;
  const quantity = Math.max(Number(item.quantity) || 0, 0);
  const grossAmount = roundPurchaseOrderMoney(price * quantity);
  const discountRate = Math.max(Number(item.discountRate) || 0, 0);
  const discountAmount = roundPurchaseOrderMoney(grossAmount * (discountRate / 100));
  const grossAfterDiscount = roundPurchaseOrderMoney(Math.max(grossAmount - discountAmount, 0));
  const isVatable = String(item.vatable ?? "").toLowerCase() === "true";
  const isVatInclusive = isVatable && String(item.vatInclusive ?? "").toLowerCase() === "true";
  const vatAmount = roundPurchaseOrderMoney(
    !isVatable ? 0 : isVatInclusive ? (grossAfterDiscount / 1.12) * 0.12 : grossAfterDiscount * 0.12,
  );
  const netOfVatAmount = roundPurchaseOrderMoney(
    isVatInclusive ? Math.max(grossAfterDiscount - vatAmount, 0) : grossAfterDiscount,
  );
  const netAmount = roundPurchaseOrderMoney(
    isVatable && !isVatInclusive ? grossAfterDiscount + vatAmount : grossAfterDiscount,
  );

  const ewtRate = Math.max(Number(String(item.ewt ?? "").replace("%", "").trim()) || 0, 0);
  const ewtAmount = roundPurchaseOrderMoney(netOfVatAmount * (ewtRate / 100));

  return { discountAmount, ewtAmount, grossAfterDiscount, grossAmount, netAmount: roundPurchaseOrderMoney(netAmount - ewtAmount), netOfVatAmount, vatAmount };
}

export function getPurchaseOrderTotals(record: Pick<PurchaseOrderRecord, "items">) {
  const totals = record.items.reduce(
    (summary, item) => {
      const amounts = getPurchaseOrderItemAmounts(item);
      return {
        ewtAmount: summary.ewtAmount + amounts.ewtAmount,
        discountAmount: summary.discountAmount + amounts.discountAmount,
        grossAmount: summary.grossAmount + amounts.grossAmount,
        netAmount: summary.netAmount + amounts.netAmount,
        netOfVatAmount: summary.netOfVatAmount + amounts.netOfVatAmount,
        vatAmount: summary.vatAmount + amounts.vatAmount,
      };
    },
    { discountAmount: 0, ewtAmount: 0, grossAmount: 0, netAmount: 0, netOfVatAmount: 0, vatAmount: 0 },
  );

  return {
    ewtAmount: roundPurchaseOrderMoney(totals.ewtAmount),
    discountAmount: roundPurchaseOrderMoney(totals.discountAmount),
    grossAmount: roundPurchaseOrderMoney(totals.grossAmount),
    netAmount: roundPurchaseOrderMoney(totals.netAmount),
    netOfVatAmount: roundPurchaseOrderMoney(totals.netOfVatAmount),
    vatAmount: roundPurchaseOrderMoney(totals.vatAmount),
  };
}

export function roundPurchaseOrderMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getPurchaseOrderParty(record: Pick<PurchaseOrderRecord, "vceCode" | "vceName">) {
  return {
    partyCode: record.vceCode,
    partyName: record.vceName,
  };
}

export function formatPurchaseOrderAmount(amount: number) {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

export function formatPurchaseOrderDetailAmount(amount: number) {
  return amount === 0 ? "" : formatPurchaseOrderAmount(amount);
}

export function formatPurchaseOrderDate(value: string) {
  if (!value) return "";

  const [year, month, day] = value.split("-");

  return year && month && day ? `${month}/${day}/${year}` : value;
}

export function formatPurchaseOrderDisplayDate(value: string) {
  if (!value) return "";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

export function loadPurchaseOrders() {
  if (typeof window === "undefined") return purchaseOrderSeedRecords;

  try {
    const stored = window.localStorage.getItem(PurchaseOrderStorageKey);

    if (!stored) return purchaseOrderSeedRecords;

    const parsed = JSON.parse(stored) as PurchaseOrderRecord[];

    return Array.isArray(parsed) && parsed.length > 0 ? parsed.map(normalizePurchaseOrderRecordDefaults) : purchaseOrderSeedRecords;
  } catch {
    return purchaseOrderSeedRecords;
  }
}

function normalizePurchaseOrderRecordDefaults(record: Partial<PurchaseOrderRecord>): PurchaseOrderRecord {
  const transNo = record.transNo ?? "";

  return {
    id: record.id ?? createPurchaseOrderId("po"),
    partyId: record.partyId ?? "",
    vceCode: record.vceCode ?? "",
    vceName: record.vceName ?? "",
    purchaseType: record.purchaseType ?? "",
    transNo,
    documentDate: record.documentDate ?? new Date().toISOString().slice(0, 10),
    prNo: record.prNo ?? "",
    purchaseRequestId: record.purchaseRequestId ?? "",
    copyFromSource: record.copyFromSource ?? "",
    status: normalizePurchaseOrderStatus(record.status),
    vatInclusiveMode: record.vatInclusiveMode ?? "VAT Inc",
    currency: record.currency ?? "PHP",
    exchangeRate: Number(record.exchangeRate) || 1,
    address: record.address ?? "",
    deliveryAddress: record.deliveryAddress ?? "",
    deliveryLocation: record.deliveryLocation ?? "",
    partialDelivery: Boolean(record.partialDelivery),
    contactNo: record.contactNo ?? "",
    contactPerson: record.contactPerson ?? "",
    emailAddress: record.emailAddress ?? "",
    deliveryDate: record.deliveryDate ?? new Date().toISOString().slice(0, 10),
    termId: record.termId ?? "",
    termsOfPayment: record.termsOfPayment ?? "",
    paymentSchedules: record.paymentSchedules ?? [],
    remarks: record.remarks ?? "",
    discountAmount: Number(record.discountAmount) || 0,
    vatAmount: Number(record.vatAmount) || 0,
    projectCode: record.projectCode ?? "",
    projectName: record.projectName ?? "",
    projectResponsibilityCenterId: record.projectResponsibilityCenterId ?? "",
    importationNo: record.importationNo ?? "",
    partialPayment: Boolean(record.partialPayment),
    accountingEntries:
      record.accountingEntries?.map((entry) =>
        createPurchaseOrderAccountingEntry({
          ...entry,
          debit: Number(entry.debit) || 0,
          credit: Number(entry.credit) || 0,
        }),
      ) ??
      createPurchaseOrderAccountingEntries({
        partyCode: record.vceCode ?? "",
        partyName: record.vceName ?? "",
        refNo: transNo,
      }),
    items: (record.items ?? [createBlankPurchaseOrderItem()]).map(normalizePurchaseOrderItemDefaults),
    attachments: record.attachments ?? [],
  };
}

function createPurchaseOrderAccountingEntries({
  partyCode = "",
  partyName = "",
  refNo = "",
}: {
  partyCode?: string;
  partyName?: string;
  refNo?: string;
} = {}) {
  return [
    createPurchaseOrderAccountingEntry({
      accountTitle: "Inventory",
      debit: 0,
      particulars: "Purchase order accrual",
      refNo,
    }),
    createPurchaseOrderAccountingEntry({
      accountTitle: "Accounts Payable",
      credit: 0,
      partyCode,
      partyName,
      particulars: "Purchase order accrual",
      refNo,
    }),
  ];
}

function createPurchaseOrderAccountingEntry(entry: Partial<PurchaseOrderAccountingEntry> = {}): PurchaseOrderAccountingEntry {
  return {
    id: createPurchaseOrderId("accounting"),
    accountCode: "",
    accountTitle: "",
    debit: 0,
    credit: 0,
    partyCode: "",
    partyName: "",
    particulars: "",
    vatType: "",
    atcCode: "",
    responsibilityCenter: "",
    refNo: "",
    ...entry,
  };
}

function normalizePurchaseOrderStatus(status: unknown): PurchaseOrderStatus {
  const value = String(status ?? "");

  if (value === "Draft" || value === "For Approval" || value === "Closed" || value === "Disapproved" || value === "Cancelled") {
    return value;
  }

  if (value === "Open") return "For Approval";
  if (value === "Approved" || value === "Posted") return "Closed";

  return "Draft";
}

export function savePurchaseOrders(records: PurchaseOrderRecord[]) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(PurchaseOrderStorageKey, JSON.stringify(records));
}

export function createPurchaseOrderId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getPurchaseOrderPartyAddress(record?: {
  addresses?: Array<{ isDelivery?: boolean; isBilling?: boolean; isDefault?: boolean } & Record<string, unknown>>;
  address?: Record<string, unknown> | null;
} | null) {
  if (!record) return null;
  return (
    record.addresses?.find((address) => address.isDelivery) ??
    record.addresses?.find((address) => address.isBilling) ??
    record.addresses?.find((address) => address.isDefault) ??
    record.address ??
    null
  );
}

export function formatPartyAddress(address?: {
  addressLine1?: string;
  addressLine2?: string;
  barangay?: string;
  cityMunicipality?: string;
  province?: string;
  region?: string;
} | null) {
  if (!address) {
    return "";
  }

  return [
    address.addressLine1,
    address.addressLine2,
    address.barangay,
    address.cityMunicipality,
    address.province,
    address.region,
  ]
    .map((part) => (part ?? "").trim())
    .filter(Boolean)
    .join(", ");
}

export type PurchaseOrderTermScheduleContext = {
  id?: string;
  name?: string;
  datemode?: string;
  period?: string | number;
  downpayment?: string | number;
  downpaymentType?: "PERCENTAGE" | "AMOUNT";
};

export function addMonthsClamped(date: Date, monthCount: number) {
  const day = date.getDate();
  const targetDate = new Date(date.getFullYear(), date.getMonth() + monthCount, 1);
  const lastTargetDay = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0).getDate();
  targetDate.setDate(Math.min(day, lastTargetDay));
  return targetDate;
}

export function formatDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(value: string) {
  if (!value) return new Date();
  const parts = value.split("-").map(Number);
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function generateDefaultPaymentSchedule(
  poDate: string,
  termNameOrDays: string | number = 0,
  totalAmount = 0,
  availableTerms: PurchaseOrderTermScheduleContext[] = [],
): PaymentScheduleItem[] {
  let datemode = "";
  let period = 0;
  const termStr = String(termNameOrDays ?? "").trim();
  const baseDate = parseLocalDate(poDate);
  let matchedTerm: PurchaseOrderTermScheduleContext | undefined;

  if (typeof termNameOrDays === "number") {
    datemode = "day";
    period = termNameOrDays;
  } else if (termStr) {
    matchedTerm = availableTerms.find(
      (t) =>
        (t.id && t.id.toLowerCase() === termStr.toLowerCase()) ||
        (t.name && t.name.toLowerCase() === termStr.toLowerCase()) ||
        (t.id && termStr.toLowerCase().includes(t.id.toLowerCase())),
    );

    if (matchedTerm) {
      datemode = (matchedTerm.datemode ?? "").toLowerCase();
      period = Number(matchedTerm.period) || 0;
    } else {
      const lower = termStr.toLowerCase();
      if (lower.includes("annual") || lower.includes("yearly")) {
        datemode = "year";
        period = 1;
      } else if (lower.includes("semi-annual")) {
        datemode = "month";
        period = 6;
      } else if (lower.includes("quarterly")) {
        datemode = "month";
        period = 3;
      } else if (lower.includes("year")) {
        const matchYear = lower.match(/(\d+)\s*year/);
        datemode = "year";
        period = matchYear ? parseInt(matchYear[1], 10) : 1;
      } else if (lower.includes("month")) {
        const matchMonth = lower.match(/(\d+)\s*month/);
        datemode = "month";
        period = matchMonth ? parseInt(matchMonth[1], 10) : 1;
      } else if (lower.includes("day") || lower.startsWith("net")) {
        const matchDay = lower.match(/\d+/);
        datemode = "day";
        period = matchDay ? parseInt(matchDay[0], 10) : 0;
      } else if (lower.includes("cod") || lower.includes("cash") || lower.includes("immediate")) {
        datemode = "day";
        period = 0;
      } else {
        const matchNum = lower.match(/\d+/);
        datemode = "day";
        period = matchNum ? parseInt(matchNum[0], 10) : 0;
      }
    }
  }

  const originalTotalAmount = Math.max(0, totalAmount);
  const configuredDownpayment = Math.max(0, Number(matchedTerm?.downpayment ?? 0));
  const isExactDownpayment = matchedTerm?.downpaymentType === "AMOUNT";
  const downpayment = roundPurchaseOrderMoney(
    isExactDownpayment
      ? Math.min(originalTotalAmount, configuredDownpayment)
      : originalTotalAmount * (Math.min(100, configuredDownpayment) / 100),
  );
  const downpaymentPercentage = originalTotalAmount > 0 ? (downpayment / originalTotalAmount) * 100 : 0;
  totalAmount = Math.max(0, originalTotalAmount - downpayment);
  const downpaymentItems: PaymentScheduleItem[] =
    downpayment > 0
      ? [{
          id: createPurchaseOrderId("sched"),
          installmentNo: 1,
          dueDate: formatDateString(baseDate),
          percentage: downpaymentPercentage,
          amount: downpayment,
          remarks: isExactDownpayment
            ? `Downpayment (fixed amount: ${formatPurchaseOrderAmount(downpayment)})`
            : `Downpayment (${downpaymentPercentage}% of total)`,
        }]
      : [];

  // Determine number of installments:
  // If term is in years (e.g. 1 year, Annual): 12 monthly payments per year!
  let numInstallments = 1;

  if (datemode === "year") {
    numInstallments = Math.max(1, (period || 1) * 12);
  } else if (datemode === "month") {
    numInstallments = Math.max(1, period);
  }

  if (numInstallments > 1) {
    const basePct = 100 / numInstallments;
    const totalCents = Math.round(roundPurchaseOrderMoney(totalAmount) * 100);
    const baseAmount = Math.floor(totalCents / numInstallments) / 100;
    const items: PaymentScheduleItem[] = [];
    let accumulatedPct = 0;
    let accumulatedAmount = 0;

    for (let i = 1; i <= numInstallments; i++) {
      const isLast = i === numInstallments;
      const pct = originalTotalAmount > 0
        ? (isLast ? 100 - downpaymentPercentage - accumulatedPct : basePct * (totalAmount / originalTotalAmount))
        : 0;
      accumulatedPct += pct;

      const instAmount = isLast
        ? roundPurchaseOrderMoney(totalAmount - accumulatedAmount)
        : baseAmount;
      accumulatedAmount += instAmount;

      const dueDate = formatDateString(addMonthsClamped(baseDate, i));

      items.push({
        id: createPurchaseOrderId("sched"),
        installmentNo: i,
        dueDate,
        percentage: pct,
        amount: instAmount,
        remarks: `Installment ${i} of ${numInstallments}`,
      });
    }
    return [...downpaymentItems, ...items.map((item, index) => ({ ...item, installmentNo: index + 1 + downpaymentItems.length }))];
  }

  // Single installment (Day mode, 1 Month, or COD)
  let dueDate = formatDateString(baseDate);
  if (datemode === "month" && period === 1) {
    dueDate = formatDateString(addMonthsClamped(baseDate, 1));
  } else if (period > 0) {
    const dueObj = new Date(baseDate.getTime());
    dueObj.setDate(dueObj.getDate() + period);
    dueDate = formatDateString(dueObj);
  }

  const items = [
    {
      id: createPurchaseOrderId("sched"),
      installmentNo: 1,
      dueDate,
      percentage: originalTotalAmount > 0 ? (totalAmount / originalTotalAmount) * 100 : 0,
      amount: roundPurchaseOrderMoney(totalAmount),
      remarks:
        datemode === "month" && period === 1
          ? "Full payment due in 1 month"
          : period > 0
            ? `Full payment due in ${period} days`
            : "Full payment due upon receipt",
    },
  ];
  return downpaymentItems.length > 0
    ? [...downpaymentItems, { ...items[0], installmentNo: 2, remarks: "Balance payment after downpayment" }]
    : items;
}

/**
 * Only an approved Purchase Request ("Closed" = backend POSTED, with a permanent PR No.) can be copied
 * into a Purchase Order. The backend enforces the same rule.
 */
export function isCopyablePurchaseRequest(request: { status: string; transNo: string }) {
  return request.status === "Closed" && !/TMP-/i.test(request.transNo);
}

/**
 * PO quantity already ordered per Purchase Request line, from For Approval and Closed orders.
 * Same rule as the backend's remaining-quantity check; `excludeOrderId` leaves out the order being edited.
 */
export function getPurchaseRequestOrderedQuantities(orders: readonly PurchaseOrderRecord[], excludeOrderId?: string) {
  const orderedByEntryId = new Map<string, number>();
  orders
    .filter((order) => order.id !== excludeOrderId && ["For Approval", "Closed"].includes(order.status))
    .forEach((order) =>
      order.items?.forEach((item) => {
        if (!item.purchaseRequestEntryId) return;
        orderedByEntryId.set(item.purchaseRequestEntryId, (orderedByEntryId.get(item.purchaseRequestEntryId) ?? 0) + (Number(item.quantity) || 0));
      }),
    );
  return orderedByEntryId;
}

/** Quantity of a Purchase Request line not yet ordered on another Purchase Order. */
export function getPurchaseRequestLineRemainingQuantity(item: { id: string; quantity: number | string }, orderedByEntryId: ReadonlyMap<string, number>) {
  return Math.max((Number(item.quantity) || 0) - (orderedByEntryId.get(item.id) ?? 0), 0);
}

/**
 * PR and Canvass numbers already copied into a Purchase Order. A source can be copied only once, so
 * Copy From (form and AI assistant) hides these. Cancelled orders free their sources; `excludeOrderId`
 * leaves out the order being edited.
 */
export function getPurchaseOrderUsedSourceNos(orders: readonly PurchaseOrderRecord[], excludeOrderId?: string) {
  const usedPrNos = new Set<string>();
  const usedCanvassNos = new Set<string>();

  orders
    .filter((order) => order.id !== excludeOrderId && order.status !== "Cancelled")
    .forEach((order) => {
      order.prNo?.split(/[;,]/).forEach((no) => {
        const trimmed = no.trim().toLowerCase();
        if (trimmed) usedPrNos.add(trimmed);
      });
      order.items?.forEach((item) => {
        if (item.linePrNo?.trim()) usedPrNos.add(item.linePrNo.trim().toLowerCase());
        if (item.canvassNo?.trim()) usedCanvassNos.add(item.canvassNo.trim().toLowerCase());
      });
    });

  return { usedPrNos, usedCanvassNos };
}

/** A Purchase Order that is not Closed (Draft, For Approval, Disapproved, Cancelled) can be discarded to release its PR lines. */
export function isDiscardablePurchaseOrder(order: { status: string }) {
  return order.status !== "Closed";
}
