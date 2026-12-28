import {
  createPurchaseRequestId,
  emptyPurchaseRequestItem,
  formatPurchaseRequestCurrency,
  getPurchaseRequestTotal,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import type { PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type {
  PurchaseRequestFormValues,
  PurchaseRequestItem,
  PurchaseRequestRecord,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export const PurchaseRequestCopySource = "Purchase Request";

/** A Purchase Request offered as a payment source: it copies its approved Purchase Orders, listed in `orderRecordIds`. */
export type LinkedPurchaseRequestCopyRecord = AppCopyFromRecord & { orderRecordIds: string[] };

const normalize = (value?: string | null) => (value ?? "").trim().toLowerCase();
const splitReferences = (value?: string) => (value ?? "").split(/[;,]/).map(normalize).filter(Boolean);

/** Existing requests a Purchase Request can reuse. Any status is allowed: the copy is a new, unlinked request. */
export function buildPurchaseRequestCopyRecords(requests: readonly PurchaseRequestRecord[], currentRequestId?: string): AppCopyFromRecord[] {
  return requests
    .filter((request) => request.id !== currentRequestId)
    .map((request) => {
      const hasItems = request.items.some(hasPurchaseRequestItemContent);
      return {
        amount: formatPurchaseRequestCurrency(getPurchaseRequestTotal(request)),
        disabled: !hasItems,
        disabledReason: hasItems ? undefined : "No items to copy",
        documentDate: request.prDate,
        id: request.id,
        partyName: request.vceName,
        remarks: request.remarks,
        source: PurchaseRequestCopySource,
        sourceNo: request.transNo,
        status: request.status,
      };
    });
}

/** Returns the reason the selected requests cannot be copied together into the current form, if any. */
export function getPurchaseRequestCopyError(current: PurchaseRequestFormValues, selected: readonly PurchaseRequestRecord[]) {
  const types = new Set(selected.map((request) => normalize(request.purchaseType)).filter(Boolean));
  if (types.size > 1) return "Select Purchase Requests with the same Purchase Type.";
  const [type] = types;
  if (type && current.items.some(hasPurchaseRequestItemContent) && normalize(current.purchaseType) && normalize(current.purchaseType) !== type) {
    return "The selected Purchase Request has a different Purchase Type from this request.";
  }
  return undefined;
}

/** Adds the selected requests' items and fills only the header fields that are still blank. */
export function applyPurchaseRequestCopies(current: PurchaseRequestFormValues, selected: readonly PurchaseRequestRecord[]): PurchaseRequestFormValues {
  const first = selected[0];
  if (!first) return current;

  const hasItems = current.items.some(hasPurchaseRequestItemContent);
  const vatInclusive = hasItems ? current.vatInclusive : first.vatInclusive;
  const copiedItems = selected.flatMap((request) =>
    request.items.filter(hasPurchaseRequestItemContent).map((item) => ({
      ...emptyPurchaseRequestItem,
      ...item,
      vatInclusive,
      id: createPurchaseRequestId("item"),
    })),
  );

  return {
    ...current,
    ...(current.vceCode || current.vceName
      ? {}
      : {
          vceCode: first.vceCode,
          vceName: first.vceName,
          vendorAddress: first.vendorAddress,
          deliveryAddress: current.deliveryAddress || first.deliveryAddress,
        }),
    ...(current.projectCode || current.projectName
      ? {}
      : { projectCode: first.projectCode, projectName: first.projectName, projectResponsibilityCenterId: first.projectResponsibilityCenterId }),
    ...(hasItems ? {} : { currency: first.currency, exchangeRate: first.exchangeRate }),
    purchaseType: hasItems ? current.purchaseType || first.purchaseType : first.purchaseType || current.purchaseType,
    vatInclusive,
    remarks:
      current.remarks ||
      selected
        .map((request) => request.remarks)
        .filter(Boolean)
        .join("; "),
    items: hasItems ? [...current.items.filter(hasPurchaseRequestItemContent), ...copiedItems] : copiedItems,
  };
}

/** True when the order was made from the request: by header link, line link, or PR No. */
export function isPurchaseOrderLinkedToRequest(order: PurchaseOrderRecord, request: Pick<PurchaseRequestRecord, "id" | "items" | "transNo">) {
  if (order.purchaseRequestId === request.id) return true;
  const entryIds = new Set(request.items.map((item) => item.id));
  const requestNo = normalize(request.transNo);
  return (
    splitReferences(order.prNo).includes(requestNo) ||
    order.items.some(
      (item) => Boolean(item.purchaseRequestEntryId && entryIds.has(item.purchaseRequestEntryId)) || splitReferences(item.linePrNo).includes(requestNo),
    )
  );
}

/**
 * Purchase Requests for Copy From in Accounts Payable Voucher and Request for Payment. Billing and payment follow
 * PR -> PO -> APV/RFP, so a request copies its available Purchase Orders. A request with none stays listed with the reason.
 */
export function buildLinkedPurchaseRequestCopyRecords({
  branchUnitId,
  currentPartyName,
  getOrderRecordId = (order) => order.id,
  orderRecords,
  orders,
  requests,
}: {
  branchUnitId?: number | null;
  currentPartyName?: string;
  getOrderRecordId?: (order: PurchaseOrderRecord) => string;
  /** The target's own Purchase Order Copy From records; they hold availability and remaining amount. */
  orderRecords: readonly AppCopyFromRecord[];
  orders: readonly PurchaseOrderRecord[];
  requests: readonly PurchaseRequestRecord[];
}): LinkedPurchaseRequestCopyRecord[] {
  const recordsById = new Map(orderRecords.map((record) => [record.id, record]));
  const activeOrders = orders.filter((order) => !["Cancelled", "Disapproved"].includes(order.status));
  const currentParty = normalize(currentPartyName);

  return requests
    .filter((request) => !["Cancelled", "Disapproved"].includes(request.status))
    .filter((request) => !branchUnitId || !request.branchUnitId || request.branchUnitId === branchUnitId)
    .map((request) => {
      const linkedOrders = activeOrders.filter((order) => isPurchaseOrderLinkedToRequest(order, request));
      const linkedRecords = linkedOrders.flatMap((order) => recordsById.get(getOrderRecordId(order)) ?? []);
      const enabledRecords = linkedRecords.filter((record) => !record.disabled);
      const availableRecords = currentParty ? enabledRecords.filter((record) => normalize(record.partyName) === currentParty) : enabledRecords;
      const parties = new Set(availableRecords.map((record) => normalize(record.partyName)));

      let disabledReason: string | undefined;
      if (request.status !== "Closed") disabledReason = "Approve the purchase request first";
      else if (linkedOrders.length === 0) disabledReason = "No purchase order yet. Create one from this request first";
      else if (linkedRecords.length === 0) disabledReason = "Approve its purchase order first";
      else if (enabledRecords.length === 0) disabledReason = linkedRecords[0].disabledReason || "Its purchase order is not available to copy";
      else if (availableRecords.length === 0) disabledReason = `Different party (${enabledRecords[0].partyName})`;
      else if (parties.size > 1) disabledReason = "Its purchase orders have different suppliers. Copy them from Purchase Order";

      return {
        amount: formatPurchaseRequestCurrency(
          disabledReason ? getPurchaseRequestTotal(request) : availableRecords.reduce((sum, record) => sum + parseMoneyNumberInput(record.amount ?? ""), 0),
        ),
        disabled: Boolean(disabledReason),
        disabledReason,
        documentDate: request.prDate,
        id: `PR:${request.id}`,
        orderRecordIds: disabledReason ? [] : availableRecords.map((record) => record.id),
        partyName: (availableRecords[0] ?? linkedRecords[0])?.partyName || request.vceName,
        remarks: request.remarks,
        source: PurchaseRequestCopySource,
        sourceNo: request.transNo,
      };
    });
}

/** Replaces selected Purchase Request ids with the ids of the Purchase Orders they copy. */
export function resolveLinkedPurchaseRequestSelection(records: readonly LinkedPurchaseRequestCopyRecord[], selectedIds: readonly string[]) {
  const recordsById = new Map(records.map((record) => [record.id, record]));
  return [...new Set(selectedIds.flatMap((id) => recordsById.get(id)?.orderRecordIds ?? [id]))];
}

/** A blank row keeps the default quantity of 1, so quantity alone is not content. */
function hasPurchaseRequestItemContent(item: PurchaseRequestItem) {
  return Boolean(item.itemCode.trim() || item.barcode.trim() || item.description.trim() || item.lotNo.trim() || Number(item.cost) > 0);
}

/**
 * The Purchase Order and Purchase Request a voucher came from, for the PR -> PO -> APV tracker.
 * The voucher header reference can hold the request number, so the order is also looked up by id and by line references.
 */
export function findVoucherSourceDocuments({
  headerReferenceNo,
  lineReferenceNos,
  orderIds,
  orders,
  requests,
}: {
  headerReferenceNo: string;
  lineReferenceNos: string[];
  orderIds: Array<string | null | undefined>;
  orders: PurchaseOrderRecord[];
  requests: PurchaseRequestRecord[];
}) {
  const references = [...splitReferences(headerReferenceNo), ...lineReferenceNos.flatMap(splitReferences)];
  const orderId = orderIds.find((id) => id && orders.some((order) => order.id === id));
  const order = orders.find((record) => (orderId ? record.id === orderId : references.includes(normalize(record.transNo))));
  const request =
    (order && requests.find((record) => isPurchaseOrderLinkedToRequest(order, record))) ??
    requests.find((record) => references.includes(normalize(record.transNo)));

  return { order, request };
}
