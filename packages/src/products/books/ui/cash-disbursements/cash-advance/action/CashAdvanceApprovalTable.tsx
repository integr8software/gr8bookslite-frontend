import type { CashAdvanceItem, CashAdvanceRowApprovalState } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import { CashAdvanceApprovalAmountField } from "./CashAdvanceApprovalAmountField";

export function CashAdvanceApprovalTable({ rows, rowApproval, error, isLoading }: {
  rows: CashAdvanceItem[];
  rowApproval: CashAdvanceRowApprovalState;
  error?: string;
  isLoading?: boolean;
}) {
  return (
    <div className="mb-4 text-left">
      <p className="mb-2 text-xs text-darknavy/70">Enter the amount authorized for each employee in the request currency.</p>
      {isLoading ? <p role="status">Loading employees...</p> : (
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-darknavy/15 text-left">
              <th className="p-2">Employee Name</th>
              <th className="p-2 text-right">Requested Amount</th>
              <th className="p-2 text-right">Approved Amount</th>
            </tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id} className="border-b border-darknavy/10">
              <td className="p-2">{row.partyName}</td>
              <td className="p-2 text-right">{formatCashAdvanceAmount(Number(row.amount))}</td>
              <td className="p-2"><CashAdvanceApprovalAmountField
                employeeName={row.partyName}
                value={rowApproval.amounts[row.id]}
                error={rowApproval.errors[row.id]}
                disabled={rowApproval.disabled}
                onChange={(value) => rowApproval.onChange(row.id, value)}
              /></td>
            </tr>)}</tbody>
            <tfoot><tr className="font-semibold">
              <td className="p-2">Totals</td>
              <td className="p-2 text-right">{formatCashAdvanceAmount(rows.reduce((sum, row) => sum + Number(row.amount), 0))}</td>
              <td className="p-2 text-right">{formatCashAdvanceAmount(rows.reduce((sum, row) => sum + Math.round(Number(rowApproval.amounts[row.id] || 0) * 100), 0) / 100)}</td>
            </tr></tfoot>
          </table>
        </div>
      )}
      {error ? <p role="alert" className="mt-2 text-xs text-coralpink">{error}</p> : null}
    </div>
  );
}
