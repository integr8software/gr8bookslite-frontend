import type { ApprovalTransactionApiRecord } from "@gr8books/books/types/approval-management/ApprovalTransactionTypes";
import { TransactionApprovalHistory } from "@gr8books/books/ui/transactions/approval/TransactionApprovalHistory";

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
