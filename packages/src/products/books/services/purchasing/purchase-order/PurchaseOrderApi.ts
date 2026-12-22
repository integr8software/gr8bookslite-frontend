import { formatPurchaseTypesFromSelection, parsePurchaseTypesToSelection } from "@gr8books/frontend/products/books/data/parties/PartyPurchaseTypeData";
import {
  purchaseOrderControllerCreateV1,
  purchaseOrderControllerFindAllV1,
  purchaseOrderControllerFindOneV1,
  purchaseOrderControllerRemoveV1,
  purchaseOrderControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/purchase-order/purchase-order";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { cleanQueryParams } from "@gr8books/frontend/shared/utils/query.util";
import type { CreatePurchaseOrderDto, PurchaseOrderResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  createPurchaseOrderFormValues,
  createPurchaseOrderRecord,
  getPurchaseOrderItemAmounts,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import type {
  PurchaseOrderFormValues,
  PurchaseOrderRecord,
  PurchaseOrderStatus,
  PaymentScheduleItem,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";

export type PurchaseOrderCopyFromCandidate = {
  amount: number;
  availableAmount: number;
  availableGrossAmount: number;
  branchUnitId: number;
  consumedAmount: number;
  consumedGrossAmount: number;
  currency: string;
  documentDate: string;
  exchangeRate: number;
  grossAmount: number;
  id: string;
  partyCode: string;
  partyId?: string | null;
  partyName: string;
  projectCode?: string | null;
  projectName?: string | null;
  remarks?: string | null;
  source: "Purchase Order";
  sourceNo: string;
  transactionNo: string;
};

export type PurchaseOrderApprovalHistory = {
  createdAt: string;
  submittedAt: string | null;
  status: "DRAFT" | "FOR_APPROVAL" | "POSTED" | "DISAPPROVED" | "CANCELLED";
  postedAt: string | null;
  disapprovedAt: string | null;
  approvers: Array<{
    name: string;
    sequence: number;
    status: string;
    approvedAt: string | null;
    remarks: string | null;
  }>;
};

export async function fetchPurchaseOrderApprovalHistory(id: string): Promise<PurchaseOrderApprovalHistory> {
  const response = await ApiClient.get<{ history: PurchaseOrderApprovalHistory }>(
    `/purchasing/purchase-order/${encodeURIComponent(id)}/approval-history`,
  );
  return response.data.history;
}

export async function fetchPurchaseOrders(): Promise<PurchaseOrderRecord[]> {
  const firstPage = await purchaseOrderControllerFindAllV1({ page: 1, limit: 100 });
  // Load the remaining pages too, so older orders stay available to Copy From and reference lookups.
  const otherPages = await Promise.all(
    Array.from({ length: Math.max(0, firstPage.pagination.totalPages - 1) }, (_, index) =>
      purchaseOrderControllerFindAllV1({ page: index + 2, limit: 100 }),
    ),
  );
  return [firstPage, ...otherPages].flatMap((response) => response.purchaseOrders.map(mapPurchaseOrderResponse));
}

export async function fetchPurchaseOrder(id: string): Promise<PurchaseOrderRecord> {
  const response = await purchaseOrderControllerFindOneV1(id);
  return mapPurchaseOrderResponse(response.purchaseOrder);
}

export async function fetchPurchaseOrderCopyFromCandidates(
  query: {
    branchUnitId?: number | null;
    limit?: number;
    page?: number;
    partyCode?: string | null;
    partyId?: string | null;
    search?: string | null;
  } = {},
): Promise<PurchaseOrderCopyFromCandidate[]> {
  const response = await ApiClient.get<{ records: PurchaseOrderCopyFromCandidate[] }>("/purchasing/purchase-order/copy-from/candidates", {
    params: cleanQueryParams({
      branchUnitId: query.branchUnitId,
      limit: query.limit ?? 100,
      page: query.page ?? 1,
      partyCode: query.partyCode,
      partyId: query.partyId,
      search: query.search,
    }),
  });

  return response.data.records;
}

export async function createPurchaseOrder(values: PurchaseOrderFormValues, branchUnitId?: number | null, saveAsDraft = false) {
  return purchaseOrderControllerCreateV1(toPayload(values, branchUnitId, saveAsDraft));
}

export async function updatePurchaseOrder(id: string, values: PurchaseOrderFormValues, branchUnitId?: number | null, saveAsDraft = false) {
  return purchaseOrderControllerUpdateV1(id, toPayload(values, branchUnitId, saveAsDraft));
}

export async function deletePurchaseOrder(id: string) {
  return purchaseOrderControllerRemoveV1(id);
}

export function mapPurchaseOrderResponse(response: PurchaseOrderResponseDto): PurchaseOrderRecord {
  const defaults = createPurchaseOrderFormValues();
  return createPurchaseOrderRecord(
    {
      ...defaults,
      branchUnitId: response.branchUnitId,
      purchaseRequestId: response.purchaseRequestId ?? "",
      copyFromSource: response.items.some((item) => Boolean(item.canvassNo))
        ? "Canvass"
        : response.purchaseRequestId || response.items.some((item) => Boolean(item.prNo))
          ? "Purchase Request"
          : "",
      partyId: response.partyId,
      vceCode: response.partyCode,
      vceName: response.partyName,
      purchaseType: formatPurchaseTypesFromSelection(parsePurchaseTypesToSelection(response.purchaseType)),
      vatInclusiveMode: response.vatInclusiveMode === "VAT Ex" ? "VAT Ex" : "VAT Inc",
      transNo: response.transNo,
      documentDate: response.poDate.slice(0, 10),
      deliveryDate: response.dateNeeded?.slice(0, 10) ?? "",
      prNo: response.prNo ?? "",
      status: mapStatus(response.status),
      currency: response.currency,
      exchangeRate: response.exchangeRate,
      address: response.address ?? "",
      deliveryAddress: response.deliveryAddress ?? "",
      deliveryLocation: response.deliveryLocation ?? "",
      partialDelivery: response.partialDelivery ?? false,
      emailAddress: response.emailAddress ?? "",
      contactNo: response.contactNo ?? "",
      contactPerson: response.contactPerson ?? "",
      projectCode: response.projectCode ?? "",
      projectName: response.projectName ?? "",
      projectResponsibilityCenterId: response.projectResponsibilityCenterId ?? "",
      termId: response.termId ?? "",
      termsOfPayment: response.termsOfPayment ?? "",
      paymentSchedules: (response.paymentSchedules ?? []).map((schedule, index): PaymentScheduleItem => ({
        id: String(schedule.id ?? `payment-schedule-${index + 1}`),
        installmentNo: Number(schedule.installmentNo ?? index + 1),
        dueDate: typeof schedule.dueDate === "string" ? schedule.dueDate.slice(0, 10) : "",
        percentage: Number(schedule.percentage ?? 0),
        amount: Number(schedule.amount ?? 0),
        remarks: String(schedule.remarks ?? ""),
      })),
      remarks: response.remarks ?? "",
      items: response.items.map((item) => ({
        ...defaults.items[0],
        id: item.id,
        purchaseRequestEntryId: item.purchaseRequestEntryId ?? "",
        responsibilityCenterId: item.responsibilityCenterId ?? "",
        serviceMaintenanceId: item.serviceMaintenanceId ?? "",
        itemId: item.itemId ?? "",
        itemCode: item.itemCode ?? "",
        barcode: item.barcode ?? "",
        itemName: item.description,
        color: item.color ?? "",
        brand: item.brand ?? "",
        size: item.size ?? "",
        model: item.model ?? "",
        uom: item.uom ?? "",
        lotNo: item.lotNo ?? "",
        prQuantity: item.prQty,
        quantity: item.poQty,
        cost: item.price,
        discountRate: item.discountRate,
        discountAmount: item.discountAmount,
        vatAmount: item.vatAmount,
        vatable: item.vatable ? "True" : "False",
        vatInclusive: item.vatInclusive ? "True" : "False",
        atcCode: (item as { atcCode?: string | null }).atcCode ?? "",
        ewt: (item as { ewt?: string | null }).ewt ?? "",
        linePrNo: item.prNo ?? "",
        canvassNo: item.canvassNo ?? "",
        responsibilityCenter: item.responsibilityCenter ?? "",
      })),
    },
    response.id,
  );
}

function toPayload(values: PurchaseOrderFormValues, branchUnitId?: number | null, saveAsDraft = false): CreatePurchaseOrderDto {
  return {
    saveAsDraft,
    branchUnitId: branchUnitId ?? undefined,
    purchaseRequestId: values.purchaseRequestId || null,
    transNo: values.transNo.trim(),
    poDate: values.documentDate,
    dateNeeded: values.deliveryDate || null,
    partyId: values.partyId || null,
    partyCode: values.vceCode.trim(),
    purchaseType: parsePurchaseTypesToSelection(values.purchaseType),
    vatInclusiveMode: values.vatInclusiveMode ?? "VAT Inc",
    address: values.address || null,
    deliveryAddress: values.deliveryAddress || null,
    deliveryLocation: values.deliveryLocation || null,
    partialDelivery: values.partialDelivery,
    emailAddress: values.emailAddress || null,
    contactNo: values.contactNo || null,
    contactPerson: values.contactPerson || null,
    projectCode: values.projectCode || null,
    projectName: values.projectName || null,
    projectResponsibilityCenterId: values.projectResponsibilityCenterId || null,
    termId: values.termId || null,
    termsOfPayment: values.termsOfPayment || null,
    paymentSchedules: values.paymentSchedules ?? [],
    prNo: values.purchaseRequestId ? (values.items.find((item) => item.linePrNo)?.linePrNo || null) : null,
    currency: values.currency,
    exchangeRate: Number(values.exchangeRate) || 1,
    remarks: values.remarks || null,
    items: values.items.map((item) => {
      const amounts = getPurchaseOrderItemAmounts(item);

      return {
        purchaseRequestEntryId: item.purchaseRequestEntryId || null,
        responsibilityCenterId: item.responsibilityCenterId || null,
        serviceMaintenanceId: item.serviceMaintenanceId || null,
        itemId: item.itemId || null,
        itemCode: item.itemCode || null,
        barcode: item.barcode || null,
        description: item.itemName.trim(),
        color: item.color || null,
        brand: item.brand || null,
        size: item.size || null,
        model: item.model || null,
        uom: item.uom || null,
        lotNo: item.lotNo || null,
        prQty: Number(item.prQuantity) || 0,
        poQty: Number(item.quantity) || 0,
        price: Number(item.cost) || 0,
        discountRate: Number(item.discountRate) || 0,
        discountAmount: amounts.discountAmount,
        vatAmount: amounts.vatAmount,
        vatable: item.vatable === "True",
        vatInclusive: item.vatInclusive === "True",
        atcCode: item.atcCode || null,
        ewt: item.ewt || null,
        prNo: item.linePrNo || null,
        canvassNo: item.canvassNo || null,
        responsibilityCenter: item.responsibilityCenter || null,
      };
    }),
  };
}

function mapStatus(status: PurchaseOrderResponseDto["status"]): PurchaseOrderStatus {
  return ({ DRAFT: "Draft", FOR_APPROVAL: "For Approval", POSTED: "Closed", DISAPPROVED: "Disapproved", CANCELLED: "Cancelled" } as const)[
    status
  ];
}
