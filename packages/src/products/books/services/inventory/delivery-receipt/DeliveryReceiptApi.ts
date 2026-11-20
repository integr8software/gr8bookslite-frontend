import { OrvalApiClient } from '@gr8books/frontend/shared/services/api/OrvalApiClient';
import type {
  DeliveryReceiptFormValues,
  DeliveryReceiptRecord,
  DeliveryReceiptStatus,
} from '@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes';

type ApiDeliveryReceipt = {
  id: string;
  postedAt?: string | null;
  branchUnitId: number;
  customerCode?: string;
  customerName: string;
  deliveryDate: string;
  documentDate: string;
  formValues: DeliveryReceiptFormValues;
  referenceNo?: string;
  status: DeliveryReceiptStatus;
  temporaryId?: string | null;
  totalQuantity: number;
  transactionNo: string;
};

export async function fetchDeliveryReceipts() {
  const response = await OrvalApiClient<{ receipts: ApiDeliveryReceipt[] }>({
    url: '/inventory/delivery-receipt',
    method: 'GET',
  });
  return response.receipts.map(mapDeliveryReceipt);
}

export async function fetchDeliveryReceipt(id: string) {
  const response = await OrvalApiClient<{ receipt: ApiDeliveryReceipt }>({
    url: `/inventory/delivery-receipt/${encodeURIComponent(id)}`,
    method: 'GET',
  });
  return mapDeliveryReceipt(response.receipt);
}

export async function createDeliveryReceipt(values: DeliveryReceiptFormValues, branchUnitId: number) {
  const response = await OrvalApiClient<{ receipt: ApiDeliveryReceipt }>({
    url: '/inventory/delivery-receipt',
    method: 'POST',
    data: createSavePayload(values, branchUnitId),
  });
  return mapDeliveryReceipt(response.receipt);
}

export async function updateDeliveryReceipt(record: DeliveryReceiptRecord, branchUnitId: number) {
  const response = await OrvalApiClient<{ receipt: ApiDeliveryReceipt }>({
    url: `/inventory/delivery-receipt/${encodeURIComponent(record.id)}`,
    method: 'PATCH',
    data: createSavePayload(record.formValues!, branchUnitId),
  });
  return mapDeliveryReceipt(response.receipt);
}

export async function updateDeliveryReceiptStatus(id: string, status: DeliveryReceiptStatus) {
  const response = await OrvalApiClient<{ receipt: ApiDeliveryReceipt }>({
    url: `/inventory/delivery-receipt/${encodeURIComponent(id)}/status`,
    method: 'PATCH',
    data: { status },
  });
  return mapDeliveryReceipt(response.receipt);
}

/** One-time, audited reversal of a posted DR; restores the deliverable SO qty and stock. */
export async function reverseDeliveryReceipt(id: string, reason: string) {
  const response = await OrvalApiClient<{ receipt: ApiDeliveryReceipt }>({
    url: `/inventory/delivery-receipt/${encodeURIComponent(id)}/reverse`,
    method: 'POST',
    data: { reason },
  });
  return mapDeliveryReceipt(response.receipt);
}

function createSavePayload(values: DeliveryReceiptFormValues, branchUnitId: number) {
  const totalQuantity = values.lineEntries.reduce((total, entry) => {
    const quantity = Number(entry.quantity.replaceAll(',', ''));
    return total + (Number.isFinite(quantity) ? quantity : 0);
  }, 0);

  return {
    branchUnitId,
    customerName: values.vceName || 'Customer',
    documentDate: values.documentDate,
    deliveryDate: values.deliveryDate,
    totalQuantity,
    formValues: values,
  };
}

function mapDeliveryReceipt(receipt: ApiDeliveryReceipt): DeliveryReceiptRecord {
  const formValues = {
    ...receipt.formValues,
    transactionNo: receipt.transactionNo,
    status: receipt.status,
  };
  return {
    id: String(receipt.id),
    branchUnitId: receipt.branchUnitId,
    postedAt: receipt.postedAt ?? null,
    customerCode: receipt.customerCode ?? formValues.vceCode ?? '',
    customerName: receipt.customerName,
    deliveryDate: String(receipt.deliveryDate).slice(0, 10),
    documentDate: String(receipt.documentDate).slice(0, 10),
    formValues,
    referenceNo: receipt.referenceNo ?? (formValues.soNo || formValues.poNo || formValues.projectRef || ''),
    status: receipt.status,
    totalQuantity: Number(receipt.totalQuantity),
    transactionNo: receipt.transactionNo,
  };
}
