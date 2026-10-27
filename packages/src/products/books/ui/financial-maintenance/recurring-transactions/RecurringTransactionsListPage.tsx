"use client";

import { useRecurringTransactionsListPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/recurring-transactions/useRecurringTransactionsListPage";
import { RecurringTransactionsHeader } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsHeader";
import { RecurringTransactionsPreviewCard } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsPreviewCard";
import { RecurringTransactionsStatisticCards } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsStatisticCards";
import { RecurringTransactionsTable } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsTable";
import { RecurringTransactionsTableFilters } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsTableFilters";
import { RecurringTransactionsTabs } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsTabs";
import { RecurringTransactionsUpcomingScheduleCard } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsUpcomingScheduleCard";

export function RecurringTransactionsListPage() {
  const {
    activeTab,
    setActiveTab,
    filteredTemplates,
    selectedTemplate,
    selectedTemplateId,
    setSelectedTemplateId,
    selectedIds,
    handleToggleSelectRow,
    handleToggleSelectAll,
    filters,
    setFilterField,
    handleResetFilters,
    rowsPerPage,
    setRowsPerPage,
    currentPage,
    setCurrentPage,
    statistics,
    handleAddNew,
    handleEdit,
    handleToggleStatus,
    handleDuplicate,
    handleDelete,
  } = useRecurringTransactionsListPage();

  return (
    <section className="flex w-full min-w-0 max-w-full flex-col gap-3">
      {/* Page Header */}
      <RecurringTransactionsHeader onAddNew={handleAddNew} />

      {/* Navigation Tabs */}
      <RecurringTransactionsTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab: Recurring Templates */}
      {activeTab === "templates" && (
        <div className="flex w-full min-w-0 max-w-full flex-col gap-3">
          {/* Top 4 KPI Statistic Cards */}
          <RecurringTransactionsStatisticCards statistics={statistics} />

          {/* Main Unified Card: One-Row Filters + Table + Pagination */}
          <div className="w-full min-w-0 max-w-full rounded-md border border-darknavy/10 bg-white shadow-sm overflow-hidden">
            <RecurringTransactionsTableFilters
              filters={filters}
              onFilterChange={setFilterField}
              onReset={handleResetFilters}
            />

            <RecurringTransactionsTable
              templates={filteredTemplates}
              selectedTemplateId={selectedTemplateId}
              selectedIds={selectedIds}
              onSelectPreview={(t) => setSelectedTemplateId(t.id)}
              onToggleSelectRow={handleToggleSelectRow}
              onToggleSelectAll={handleToggleSelectAll}
              onEdit={handleEdit}
              onDuplicate={handleDuplicate}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDelete}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={setRowsPerPage}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
            />
          </div>

          {/* Bottom Split Section: Template Preview + Upcoming Schedule */}
          <div className="grid w-full min-w-0 max-w-full grid-cols-1 gap-3 lg:grid-cols-2 items-stretch">
            <RecurringTransactionsPreviewCard
              template={selectedTemplate}
              onEdit={handleEdit}
            />
            <RecurringTransactionsUpcomingScheduleCard
              schedules={selectedTemplate?.upcomingSchedules ?? []}
              currency="PHP"
            />
          </div>
        </div>
      )}

      {/* Tab: Scheduled Transactions */}
      {activeTab === "scheduled" && (
        <div className="w-full min-w-0 max-w-full rounded-md border border-darknavy/10 bg-white p-8 text-center shadow-sm">
          <h2 className="text-base font-bold text-darknavy">Scheduled Transactions Queue</h2>
          <p className="mt-1 text-xs text-darknavy/60">
            Monitor and execute scheduled recurring runs before posting.
          </p>
          <div className="mt-6 w-full min-w-0 overflow-x-auto rounded-md border border-darknavy/10 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-track]:bg-transparent">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-darknavy/10 text-xs font-semibold text-darknavy/70">
                <tr>
                  <th className="px-2 py-2">Scheduled Date</th>
                  <th className="px-2 py-2">Template Name</th>
                  <th className="px-2 py-2">Type</th>
                  <th className="px-2 py-2">Party</th>
                  <th className="px-2 py-2">Amount</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darknavy/5 font-medium text-darknavy">
                <tr>
                  <td className="px-2 py-2 font-semibold">Oct 01, 2025</td>
                  <td className="px-2 py-2 text-blue-600 font-semibold">Monthly Office Rent</td>
                  <td className="px-2 py-2">Accounts Payable Voucher</td>
                  <td className="px-2 py-2">Prime Land Corp.</td>
                  <td className="px-2 py-2 font-semibold">PHP 120,000.00</td>
                  <td className="px-2 py-2">
                    <span className="rounded-full bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">
                      Scheduled
                    </span>
                  </td>
                  <td className="px-2 py-2 text-right">
                    <button
                      type="button"
                      className="rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Run Now
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="px-2 py-2 font-semibold">Oct 05, 2025</td>
                  <td className="px-2 py-2 text-blue-600 font-semibold">Monthly ERP Subscription Billing</td>
                  <td className="px-2 py-2">Billing Invoice</td>
                  <td className="px-2 py-2">ABC Trading Co.</td>
                  <td className="px-2 py-2 font-semibold">PHP 15,000.00</td>
                  <td className="px-2 py-2">
                    <span className="rounded-full bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">
                      Scheduled
                    </span>
                  </td>
                  <td className="px-2 py-2 text-right">
                    <button
                      type="button"
                      className="rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Run Now
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Generated Transactions */}
      {activeTab === "generated" && (
        <div className="w-full min-w-0 max-w-full rounded-md border border-darknavy/10 bg-white p-8 text-center shadow-sm">
          <h2 className="text-base font-bold text-darknavy">Generated Transactions History</h2>
          <p className="mt-1 text-xs text-darknavy/60">
            Complete audit trail of all transactions generated from active templates.
          </p>
          <div className="mt-6 w-full min-w-0 overflow-x-auto rounded-md border border-darknavy/10 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-track]:bg-transparent">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-darknavy/10 text-xs font-semibold text-darknavy/70">
                <tr>
                  <th className="px-2 py-2">Date Generated</th>
                  <th className="px-2 py-2">Reference No.</th>
                  <th className="px-2 py-2">Template</th>
                  <th className="px-2 py-2">Party</th>
                  <th className="px-2 py-2">Amount</th>
                  <th className="px-2 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darknavy/5 font-medium text-darknavy">
                <tr>
                  <td className="px-2 py-2">Sep 01, 2025</td>
                  <td className="px-2 py-2 font-semibold text-blue-600">APV-2025-09-0012</td>
                  <td className="px-2 py-2">Monthly Office Rent</td>
                  <td className="px-2 py-2">Prime Land Corp.</td>
                  <td className="px-2 py-2 font-semibold">PHP 120,000.00</td>
                  <td className="px-2 py-2">
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      ✓ Successful
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="px-2 py-2">Sep 05, 2025</td>
                  <td className="px-2 py-2 font-semibold text-blue-600">INV-2025-09-0044</td>
                  <td className="px-2 py-2">Monthly ERP Subscription Billing</td>
                  <td className="px-2 py-2">ABC Trading Co.</td>
                  <td className="px-2 py-2 font-semibold">PHP 15,000.00</td>
                  <td className="px-2 py-2">
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      ✓ Successful
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Exceptions & Alerts */}
      {activeTab === "exceptions" && (
        <div className="w-full min-w-0 max-w-full rounded-md border border-darknavy/10 bg-white p-8 text-center shadow-sm">
          <h2 className="text-base font-bold text-darknavy">Exceptions & Alerts</h2>
          <p className="mt-1 text-xs text-darknavy/60">
            Review failed transaction generations and configuration alerts.
          </p>
          <div className="mt-6 flex flex-col gap-3 text-left">
            <div className="flex items-center justify-between rounded-md border border-red-200 bg-rose-50/50 p-4 text-xs">
              <div>
                <span className="font-bold text-rose-700">Internet Subscription</span>
                <p className="text-darknavy/70 mt-0.5">
                  Template was paused due to missing supplier invoice attachment. Requires manual action.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleToggleStatus("rt-1004")}
                className="rounded-md bg-rose-600 px-3.5 py-1.5 font-semibold text-white hover:bg-rose-700"
              >
                Resolve & Resume
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
