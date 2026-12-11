import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  fetchRequestForPaymentById,
  fetchRequestForPaymentList,
  RequestForPaymentQueryKeys,
} from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import type { RequestForPaymentRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";

/**
 * The Request for Payment a Cash or Disbursement Voucher pays: the hand-off id on Add, otherwise the
 * request number the voucher keeps in its Voucher Reference No. (a closed request is no Copy From candidate).
 * Returns the full record (lines and paying vouchers) so the voucher can show the whole process in its references.
 */
export function useRequestForPaymentVoucherSource(input: { sourceModule?: string; voucherReferenceNo: string; sourceRfpId?: string }) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const referenceNumbers = input.voucherReferenceNo
    .split(/[;,]/)
    .map((reference) => reference.trim())
    .filter(Boolean);
  const isRequestForPaymentVoucher = Boolean(input.sourceRfpId) || input.sourceModule === "REQUEST_FOR_PAYMENT";

  return useQuery({
    queryKey: [...RequestForPaymentQueryKeys.all, "voucher-source", companyId, input.sourceRfpId ?? "", referenceNumbers],
    queryFn: async (): Promise<RequestForPaymentRecord | null> => {
      if (input.sourceRfpId) return (await fetchRequestForPaymentById(input.sourceRfpId)) ?? null;
      for (const number of referenceNumbers) {
        const response = await fetchRequestForPaymentList({ search: number, limit: 100 });
        const match = response.data.find((item) => item.transactionNo.trim().toUpperCase() === number.toUpperCase());
        // The list has no paying vouchers; the detail does.
        if (match) return (await fetchRequestForPaymentById(match.id)) ?? null;
      }
      return null;
    },
    enabled: companyId !== null && isRequestForPaymentVoucher && (Boolean(input.sourceRfpId) || referenceNumbers.length > 0),
  });
}
