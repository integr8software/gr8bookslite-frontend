import type { ApprovalTransactionApiRecord } from "@/app/src/products/accounting/types/approval-management/ApprovalTransactionTypes";
import { TransactionApprovalHistory } from "@/app/src/products/accounting/ui/transactions/approval/TransactionApprovalHistory";

export function PettyCashVoucherApprovalHistory({
  transaction,
  referenceId,
}: {
  transaction?: ApprovalTransactionApiRecord;
  referenceId?: string;
}) {
  return (
    <TransactionApprovalHistory
      moduleId={transaction?.moduleScope ?? "PCV"}
      referenceId={referenceId}
      transaction={transaction}
    />
  );
}
