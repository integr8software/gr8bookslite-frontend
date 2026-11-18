"use client";

import { useState } from "react";
import { AlertTriangle, CalendarDays, FileCheck2, FileClock, Layers3 } from "lucide-react";
import { useRecurringTransactionsListPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/recurring-transactions/useRecurringTransactionsListPage";
import { RecurringTransactionsHeader } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsHeader";
import { RecurringTransactionsPreviewCard } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsPreviewCard";
import { RecurringTransactionsTable } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsTable";
import { RecurringTransactionsTableFilters } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsTableFilters";
import { RecurringTransactionsTabs } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsTabs";
import { RecurringTransactionsUpcomingScheduleCard } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsUpcomingScheduleCard";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

type PendingAction = { kind: "status" | "delete"; id: string; name: string; active: boolean } | null;

export function RecurringTransactionsListPage() {
  const page = useRecurringTransactionsListPage();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const active = page.scheduledTemplates.filter((template) => template.status === "Active");
  const today = new Date();
  const weekEnd = new Date(today);
  weekEnd.setDate(today.getDate() + 7);
  const dueSoon = active.filter((template) => {
    const date = template.upcomingSchedules[0]?.transactionDate;
    return date && new Date(date) <= weekEnd;
  });
  const awaitingApproval = active.filter((template) => template.generationMode === "Generate for Approval");
  const failed = page.scheduledTemplates.filter((template) => template.lastGeneratedStatus === "Failed");

  const cards = [
    { icon: Layers3, label: "Active Templates", value: active.length, summary: `${page.templates.length} total templates`, tone: "blue" as const, onClick: () => { page.setFilterField("status", "Active"); page.setActiveTab("templates"); } },
    { icon: CalendarDays, label: "Due in 7 Days", value: dueSoon.length, summary: "Upcoming scheduled dates", tone: "amber" as const, onClick: () => page.setActiveTab("dashboard") },
    { icon: FileClock, label: "For Approval Mode", value: awaitingApproval.length, summary: "Templates requiring review", tone: "slate" as const, onClick: () => { page.setFilterField("generationMode", "Generate for Approval"); page.setActiveTab("templates"); } },
    { icon: FileCheck2, label: "Generated", value: 0, summary: "No live generation source", tone: "emerald" as const, onClick: () => page.setActiveTab("generated") },
    { icon: AlertTriangle, label: "Failed Runs", value: failed.length, summary: "From template summaries", tone: "red" as const, onClick: () => page.setActiveTab("history") },
  ];

  return (
    <section className="grid min-w-0 gap-3">
      <RecurringTransactionsHeader onAddNew={page.handleAddNew} />
      <p className="rounded-md border border-skyblue/20 bg-skyblue/5 px-3 py-2 text-xs text-darknavy/70">Local preview: templates are saved in this browser. Scheduled dates do not generate or post accounting documents.</p>
      <RecurringTransactionsTabs activeTab={page.activeTab} onTabChange={page.setActiveTab} />
      {(page.activeTab === "dashboard" || page.activeTab === "templates") && <ModuleStatisticCards compact items={cards} className="!gap-3" />}

      {page.activeTab === "dashboard" && (
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="rounded-lg border border-darknavy/10 bg-white shadow-sm">
            <h2 className="border-b border-darknavy/10 px-4 py-3 text-sm font-bold text-darknavy">Upcoming Schedule</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-xs text-darknavy">
                <thead className="bg-slate-100 text-darknavy/70"><tr><th className="px-3 py-2">Template</th><th className="px-3 py-2">Next Run</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Mode</th></tr></thead>
                <tbody className="divide-y divide-darknavy/10">{active.filter((item) => item.upcomingSchedules.length).sort((a, b) => Date.parse(a.nextRunDate) - Date.parse(b.nextRunDate)).slice(0, 8).map((item) => <tr key={item.id}><td className="px-3 py-2 font-semibold">{item.templateName}</td><td className="px-3 py-2">{item.nextRunDate}</td><td className="px-3 py-2">{item.transactionType}</td><td className="px-3 py-2">{item.generationMode}</td></tr>)}</tbody>
              </table>
              {!active.some((item) => item.upcomingSchedules.length) && <p className="p-5 text-sm text-darknavy/60">No upcoming dates for active templates.</p>}
            </div>
          </div>
          <div className="rounded-lg border border-darknavy/10 bg-white shadow-sm">
            <h2 className="border-b border-darknavy/10 px-4 py-3 text-sm font-bold text-darknavy">Recent Exceptions</h2>
            {failed.length ? <ul className="divide-y divide-darknavy/10 text-xs">{failed.map((item) => <li key={item.id} className="px-4 py-3"><span className="font-semibold">{item.templateName}</span><span className="ml-2 text-red-700">Last generation failed</span></li>)}</ul> : <p className="p-5 text-sm text-darknavy/60">No failed runs are recorded in template summaries.</p>}
            <p className="border-t border-darknavy/10 px-4 py-2 text-xs text-darknavy/50">Execution details require a connected history service.</p>
          </div>
        </div>
      )}

      {page.activeTab === "templates" && (
        <>
          <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
            <RecurringTransactionsTableFilters filters={page.filters} onFilterChange={page.setFilterField} onReset={page.handleResetFilters} onExport={page.handleExport} />
            <RecurringTransactionsTable
              templates={page.filteredTemplates} selectedTemplateId={page.selectedTemplateId} selectedIds={page.selectedIds}
              onSelectPreview={(template) => page.setSelectedTemplateId(template.id)} onToggleSelectRow={page.handleToggleSelectRow}
              onToggleSelectAll={page.handleToggleSelectAll} onEdit={page.handleEdit} onDuplicate={page.handleDuplicate}
              onToggleStatus={(id) => { const item = page.templates.find((template) => template.id === id); if (item) setPendingAction({ kind: "status", id, name: item.templateName, active: item.status === "Active" }); }}
              onDelete={(id) => { const item = page.templates.find((template) => template.id === id); if (item) setPendingAction({ kind: "delete", id, name: item.templateName, active: false }); }}
              rowsPerPage={page.rowsPerPage} onRowsPerPageChange={page.setRowsPerPage} currentPage={page.currentPage} onPageChange={page.setCurrentPage}
            />
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <RecurringTransactionsPreviewCard template={page.selectedTemplate} onEdit={page.handleEdit} />
            <RecurringTransactionsUpcomingScheduleCard schedules={page.selectedTemplate?.upcomingSchedules ?? []} currency={page.selectedTemplate?.currency ?? "PHP"} />
          </div>
        </>
      )}

      {page.activeTab === "generated" && <EmptyDataPanel title="Generated Transactions" columns={["Document No.", "Template", "Scheduled Period", "Type", "Amount", "Approval", "Posting Status", "Generated At"]} description="No generated documents are available. Connect the recurring execution service to list real accounting documents and their approval status." />}
      {page.activeTab === "history" && <EmptyDataPanel title="Execution History" columns={["Attempted At", "Template", "Scheduled Period", "Action", "Result", "Actor", "Reason", "Document"]} description="No execution history is available. Scheduler attempts, skipped periods, and failures will appear here when the audit service is connected." />}

      <AppDialog
        isOpen={Boolean(pendingAction)}
        title={pendingAction?.kind === "delete" ? "Delete recurring template?" : pendingAction?.active ? "Pause recurring template?" : "Resume recurring template?"}
        description={pendingAction?.kind === "delete" ? `Delete ${pendingAction.name} from this browser's template list?` : `${pendingAction?.active ? "Pause" : "Resume"} ${pendingAction?.name}? This changes its local scheduling status.`}
        confirmLabel={pendingAction?.kind === "delete" ? "Delete" : pendingAction?.active ? "Pause" : "Resume"}
        tone={pendingAction?.kind === "delete" ? "danger" : "question"}
        onCancel={() => setPendingAction(null)}
        onConfirm={() => { if (!pendingAction) return; if (pendingAction.kind === "delete") page.handleDelete(pendingAction.id); else page.handleToggleStatus(pendingAction.id); setPendingAction(null); }}
      />
    </section>
  );
}

function EmptyDataPanel({ title, columns, description }: { title: string; columns: string[]; description: string }) {
  return <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
    <h2 className="border-b border-darknavy/10 px-4 py-3 text-sm font-bold text-darknavy">{title}</h2>
    <div className="overflow-x-auto"><table className="w-full min-w-[56rem] text-left text-xs"><thead className="bg-slate-100 text-darknavy/70"><tr>{columns.map((column) => <th key={column} className="border-r border-darknavy/10 px-3 py-2 last:border-r-0">{column}</th>)}</tr></thead><tbody><tr><td colSpan={columns.length} className="p-8 text-center text-sm text-darknavy/60">{description}</td></tr></tbody></table></div>
  </div>;
}
