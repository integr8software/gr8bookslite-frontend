import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { RequestForPaymentModuleCode } from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import { RequestForPaymentPaymentStepCode } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentProcessData";
import {
  createLinkedRequestForPaymentSteps,
  findRequestsForPaymentBySource,
  type RequestForPaymentSourceModule,
} from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentSourceData";
import { openRequestForPaymentVoucher } from "@gr8books/frontend/products/books/hooks/cash-disbursements/request-for-payment/openRequestForPaymentVoucher";
import {
  fetchRequestForPaymentById,
  fetchRequestsForPaymentBySource,
  RequestForPaymentQueryKeys,
} from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

/** The Request for Payment made from a PO or APV, with the tracker steps that follow the document. */
export function useLinkedRequestForPayment(sourceModule: RequestForPaymentSourceModule, sourceRecordId?: string) {
  const router = useRouter();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const query = useQuery({
    queryKey: [...RequestForPaymentQueryKeys.all, "by-source", companyId, sourceModule, sourceRecordId ?? ""],
    queryFn: async () => {
      const records = await fetchRequestsForPaymentBySource(sourceModule, sourceRecordId!);
      const requests = findRequestsForPaymentBySource(records, sourceModule, sourceRecordId!);
      // The list has no paying vouchers; the detail does.
      return requests.length ? [await fetchRequestForPaymentById(requests[0].id), ...requests.slice(1)] : [];
    },
    enabled: companyId !== null && Boolean(sourceRecordId),
    retry: false,
  });
  const requests = query.data ?? [];
  const record = requests[0];

  /** Handles a click on one of these steps. Returns false when there is no request or the step is not one of them. */
  function openStep(step: { code: string; href?: string }) {
    if (!record) return false;
    if ((step.code === RequestForPaymentModuleCode || step.code === RequestForPaymentPaymentStepCode) && step.href) {
      router.push(step.href);
      return true;
    }
    if (step.code !== "CV" && step.code !== "DV") return false;
    openRequestForPaymentVoucher(record, step.code, router.push);
    return true;
  }

  return { record, steps: createLinkedRequestForPaymentSteps(requests), openStep };
}
