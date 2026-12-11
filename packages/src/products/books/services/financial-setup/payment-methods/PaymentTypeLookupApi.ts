import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { mapClassificationFromApi } from "@gr8books/frontend/products/books/services/financial-setup/payment-methods/PaymentTypeApi";
import type {
  PaymentTypeLookupOption,
  PaymentTypeLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-methods/PaymentTypeLookupTypes";

type PaymentTypeBackendResponse = {
  id: string;
  name: string;
  classification?: string;
  sortOrder?: number;
  status?: string;
  [key: string]: unknown;
};

export async function fetchPaymentTypeLookupOptions(
  query: PaymentTypeLookupQuery = {},
): Promise<PaymentTypeLookupOption[]> {
  const response = await ApiClient.get<{ paymentTypes: PaymentTypeBackendResponse[] }>(
    "/financial-setup/payment-methods/options",
    { params: query },
  );

  return (response.data.paymentTypes ?? []).map(mapPaymentTypeToLookupOption);
}

function mapPaymentTypeToLookupOption(item: PaymentTypeBackendResponse): PaymentTypeLookupOption {
  const classification = item.classification ? mapClassificationFromApi(item.classification) : undefined;

  return {
    ...item,
    name: item.name,
    label: classification || item.name,
    classification,
    value: item.id,
    paymentTypeId: item.id,
  };
}
