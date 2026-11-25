import type { Table } from "@tanstack/react-table";
import { BankDepositPageSizeOptions } from "@gr8books/frontend/products/books/constants/cash-receipt/bank-deposit/BankDepositConstants";
import type { BankDeposit } from "@gr8books/frontend/products/books/types/cash-receipt/bank-deposit/BankDepositTypes";
import { ModuleTableHeader } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableHeader";
import { ModuleTableBody } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableBody";
import { ModuleTablePagination } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTablePagination";
import { BankDepositTableRow } from "@gr8books/frontend/products/books/ui/cash-receipt/bank-deposit/BankDepositTableRow";

export function BankDepositTable({
  table,
  isLoading,
  error,
  hasFilters,
}: {
  table: Table<BankDeposit>;
  isLoading: boolean;
  error: string;
  hasFilters: boolean;
}) {
  const rows = table.getRowModel().rows;
  const columns = table.getVisibleLeafColumns();
  const totalRows = table.getPrePaginationRowModel().rows.length;
  const { pageIndex, pageSize } = table.getState().pagination;
  const firstRow = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
  const visibleWidth = columns.reduce((sum, column) => sum + column.getSize(), 0);
  return (
    <>
      <div className="max-h-[58vh] overflow-auto">
        <table
          aria-label="Bank deposits"
          aria-busy={isLoading}
          className="w-full min-w-[64rem] table-fixed border-collapse text-left text-sm text-darknavy"
        >
          <colgroup>
            {columns.map((column) => (
              <col key={column.id} style={{ width: `${(column.getSize() / visibleWidth) * 100}%` }} />
            ))}
          </colgroup>
          <ModuleTableHeader table={table} enableColumnReorder={false} isLoading={isLoading} />
          {error ? (
            <tbody>
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-darknavy/60">
                  Check the message above, then try Refresh.
                </td>
              </tr>
            </tbody>
          ) : (
            <ModuleTableBody
              rows={rows}
              visibleColumnCount={columns.length}
              isLoading={isLoading}
              skeletonRowCount={5}
              emptyTitle={hasFilters ? "No matching bank deposits" : "No bank deposits in this branch yet"}
              emptyDescription={
                hasFilters
                  ? "Try a different deposit number, bank, reference, date range, or status."
                  : "Post a cash or check receipt first, then create a deposit from its eligible items."
              }
              renderRow={(row) => <BankDepositTableRow key={row.id} row={row} />}
            />
          )}
        </table>
      </div>
      {!isLoading && !error && (
        <ModuleTablePagination
          density="compact"
          firstRow={firstRow}
          lastRow={totalRows === 0 ? 0 : firstRow + rows.length - 1}
          label="deposits"
          page={pageIndex + 1}
          pageLimit={3}
          pageSize={pageSize}
          pageSizeOptions={BankDepositPageSizeOptions}
          totalRows={totalRows}
          totalPages={table.getPageCount()}
          onPageChange={(page) => table.setPageIndex(page - 1)}
          onPageSizeChange={(size) => table.setPageSize(size)}
        />
      )}
    </>
  );
}
