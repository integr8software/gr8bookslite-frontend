import {
  purchaseRequestControllerCreateV1,
  purchaseRequestControllerFindAllV1,
  purchaseRequestControllerFindOneV1,
  purchaseRequestControllerFindPurchaseTypesV1,
  purchaseRequestControllerUpdateV1,
} from "@/app/src/generated/api/purchase-request/purchase-request";
import { ApiClient } from "@/app/src/services/shared/api/ApiClient";
import type {
  CreatePurchaseRequestDto,
  PurchaseRequestContainerResponseDto,
  PurchaseRequestResponseDto,
  PurchaseRequestTypesResponseDto,
} from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import {
  createPurchaseRequestFormValues,
  createPurchaseRequestRecord,
} from "@/app/src/data/modules/purchasing/purchase-request/PurchaseRequestData";
import type {
  PurchaseRequestFormValues,
  PurchaseRequestRecord,
  PurchaseRequestStatus,
} from "@/app/src/types/modules/purchasing/purchase-request/PurchaseRequestTypes";

export async function fetchPurchaseRequests(): Promise<PurchaseRequestRecord[]> {
  const response = await purchaseRequestControllerFindAllV1({ page: 1, limit: 100 });

  return response.purchaseRequests.map(mapPurchaseRequestResponse);
}

export async function fetchPurchaseRequestTypes(): Promise<string[]> {
  const response: PurchaseRequestTypesResponseDto = await purchaseRequestControllerFindPurchaseTypesV1();
  return response.purchaseTypes.filter((option) => option.status === "ACTIVE").map((option) => option.name);
}

export type PurchaseRequestApprovalHistory = {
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

export async function fetchPurchaseRequestApprovalHistory(id: string): Promise<PurchaseRequestApprovalHistory> {
  const response = await ApiClient.get<{ history: PurchaseRequestApprovalHistory }>(
    `/purchasing/purchase-request/${encodeURIComponent(id)}/approval-history`,
  );
  return response.data.history;
}

export type PurchaseRequestAuditEvent = {
  id: string;
  action: string;
  actorName: string;
  description: string;
  createdAt: string;
};

export async function fetchPurchaseRequestAuditTrail(id: string, includeAll = false): Promise<{ events: PurchaseRequestAuditEvent[]; total: number }> {
  const response = await ApiClient.get<{ events: PurchaseRequestAuditEvent[]; total: number }>(
    `/purchasing/purchase-request/${encodeURIComponent(id)}/audit-trail`,
    { params: includeAll ? { all: true } : undefined },
  );
  return response.data;
}

export async function recordPurchaseRequestView(id: string, mode: "edit" | "view") {
  await ApiClient.post(`/purchasing/purchase-request/${encodeURIComponent(id)}/view`, undefined, { params: { mode } });
}

export async function fetchPurchaseRequestById(recordId: string): Promise<PurchaseRequestRecord> {
  const response = await purchaseRequestControllerFindOneV1(recordId);

  return mapPurchaseRequestResponse(response.purchaseRequest);
}

export function mapPurchaseRequestResponse(response: PurchaseRequestResponseDto): PurchaseRequestRecord {
  const defaults = createPurchaseRequestFormValues();

  return {
    ...createPurchaseRequestRecord(
      {
        ...defaults,
        vceCode: response.partyCode,
        vceName: response.partyName,
        purchaseType: response.purchaseType,
        transNo: response.transNo,
        prDate: response.prDate.slice(0, 10),
        status: mapPurchaseRequestStatus(response.status),
        currency: response.currency,
        exchangeRate: response.exchangeRate,
        bomNo: response.bomNo ?? "",
        projectCode: response.projectCode ?? "",
        projectName: response.projectName ?? "",
        projectResponsibilityCenterId: response.projectResponsibilityCenterId ?? "",
        vendorAddress: response.vendorAddress ?? "",
        remarks: response.remarks ?? "",
        forDepartment: response.forDepartment ?? "",
        responsibilityCenterId: "",
        responsibilityCenter: response.forDepartment ?? "",
        items: response.items.map((item) => ({
          id: item.id,
          itemId: item.itemId ?? "",
          serviceMaintenanceId: item.serviceMaintenanceId ?? "",
          itemCode: item.itemCode ?? "",
          barcode: item.barcode ?? "",
          description: item.description,
          uom: item.uom ?? "",
          quantity: item.qty,
          lotNo: item.lotNo ?? "",
          expiryDate: "",
          cost: item.cost,
          responsibilityCenterId: item.responsibilityCenterId ?? "",
          responsibilityCenter: item.responsibilityCenter ?? "",
        })),
      },
      response.id,
    ),
    branchUnitId: response.branchUnitId,
  };
  return createPurchaseRequestRecord(
    {
      ...defaults,
      vceCode: response.partyCode,
      vceName: response.partyName,
      purchaseType: response.purchaseType,
      transNo: response.transNo,
      prDate: response.prDate.slice(0, 10),
      status: mapPurchaseRequestStatus(response.status),
      currency: response.currency,
      exchangeRate: response.exchangeRate,
      bomNo: response.bomNo ?? "",
      projectCode: response.projectCode ?? "",
      projectName: response.projectName ?? "",
      projectResponsibilityCenterId: response.projectResponsibilityCenterId ?? "",
      vendorAddress: response.vendorAddress ?? "",
      deliveryAddress: response.deliveryAddress ?? "",
      deliveryLocation: response.deliveryLocation ?? "",
      partialDelivery: response.partialDelivery ?? false,
      vatInclusive: response.vatInclusive ?? false,
      remarks: response.remarks ?? "",
      forDepartment: response.forDepartment ?? "",
      responsibilityCenterId: "",
      responsibilityCenter: response.forDepartment ?? "",
      items: response.items.map((item) => ({
        id: item.id,
        itemId: item.itemId ?? "",
        serviceMaintenanceId: item.serviceMaintenanceId ?? "",
        itemCode: item.itemCode ?? "",
        barcode: item.barcode ?? "",
        description: item.description,
        uom: item.uom ?? "",
        quantity: item.qty,
        lotNo: item.lotNo ?? "",
        expiryDate: "",
        cost: item.cost,
        vatInclusive: item.vatInclusive ?? response.vatInclusive ?? false,
        responsibilityCenterId: item.responsibilityCenterId ?? "",
        responsibilityCenter: item.responsibilityCenter ?? "",
      })),
    },
    response.id,
  );
}

export async function createPurchaseRequest(
  values: PurchaseRequestFormValues,
  branchUnitId?: number | null,
  saveAsDraft = false,
): Promise<PurchaseRequestContainerResponseDto> {
  return purchaseRequestControllerCreateV1(toPurchaseRequestPayload(values, branchUnitId, saveAsDraft));
}

function mapPurchaseRequestStatus(status: PurchaseRequestResponseDto["status"]): PurchaseRequestStatus {
  const statuses: Record<PurchaseRequestResponseDto["status"], PurchaseRequestStatus> = {
    DRAFT: "Draft",
    FOR_APPROVAL: "For Approval",
    POSTED: "Posted",
    DISAPPROVED: "Disapproved",
    CANCELLED: "Cancelled",
  };

  return statuses[status];
}

export async function updatePurchaseRequest(
  id: string,
  values: PurchaseRequestFormValues,
  branchUnitId?: number | null,
  saveAsDraft = false,
): Promise<PurchaseRequestContainerResponseDto> {
  return purchaseRequestControllerUpdateV1(id, toPurchaseRequestPayload(values, branchUnitId, saveAsDraft));
}

export async function discardPurchaseRequestDraft(id: string): Promise<void> {
  await ApiClient.delete(`/purchasing/purchase-request/${id}/draft`);
}

function toPurchaseRequestPayload(values: PurchaseRequestFormValues, branchUnitId?: number | null, saveAsDraft = false): CreatePurchaseRequestDto {
  return {
    branchUnitId: branchUnitId ?? undefined,
    saveAsDraft,
    transNo: values.transNo.trim(),
    prDate: values.prDate,
    partyCode: values.vceCode.trim(),
    partyName: values.vceName.trim(),
    purchaseType: values.purchaseType,
    vendorAddress: values.vendorAddress.trim() || null,
    projectCode: values.projectCode.trim() || null,
    projectName: values.projectName.trim() || null,
    projectResponsibilityCenterId: values.projectResponsibilityCenterId || null,
    deliveryAddress: values.deliveryAddress.trim() || null,
    deliveryLocation: values.deliveryLocation.trim() || null,
    partialDelivery: values.partialDelivery,
    vatInclusive: values.vatInclusive,
    currency: values.currency,
    exchangeRate: Number(values.exchangeRate) || 1,
    forDepartment: values.responsibilityCenter.trim() || values.forDepartment.trim() || null,
    bomNo: values.bomNo.trim() || null,
    remarks: values.remarks.trim() || null,
    items: values.items.map((item) => ({
      id: /^\d+$/.test(item.id) ? item.id : undefined,
      itemId: item.itemId || null,
      serviceMaintenanceId: item.serviceMaintenanceId || null,
      itemCode: item.itemCode.trim() || null,
      barcode: item.barcode.trim() || null,
      description: item.description.trim(),
      uom: item.uom.trim() || null,
      qty: Number(item.quantity) || 0,
      lotNo: item.lotNo.trim() || null,
      cost: Number(item.cost) || 0,
      vatInclusive: values.vatInclusive,
      responsibilityCenterId: item.responsibilityCenterId || null,
      responsibilityCenter: item.responsibilityCenter.trim() || null,
    })),
  };
}
