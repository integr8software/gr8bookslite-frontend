"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { useCallback, useState } from "react";
import { ProjectMaintenanceStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/project-maintenance/ProjectMaintenanceConstants";
import { useProjectMaintenanceListPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenanceListPage";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import type { ProjectMaintenanceDrawerState } from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceDrawer";
import { ProjectMaintenanceHeader } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceHeader";
import { ProjectMaintenanceStatisticCards } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceStatisticCards";
import { ProjectMaintenanceTable } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceTable";
import { ProjectMaintenanceImportDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceImportDialog";

export function ProjectMaintenanceListPage() {
  const page = useProjectMaintenanceListPage();
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [drawerState, setDrawerState] = useState<ProjectMaintenanceDrawerState>(null);
  const [drawerVersion, setDrawerVersion] = useState(0);
  const closeDrawer = useCallback(() => setDrawerState(null), []);
  const openAddDrawer = useCallback(() => {
    setDrawerVersion((version) => version + 1);
    setDrawerState({ mode: "add" });
  }, []);
  useMaintenanceAddDrawerSpotlight(() => {
    if (page.permissions.canCreate) {
      openAddDrawer();
    }
  }, closeDrawer);
  const hasActiveFilters = page.query.trim().length > 0 || page.statusFilter !== "Active";

  return (
    <section className="grid gap-3">
      <ProjectMaintenanceHeader onAdd={openAddDrawer} onImport={() => setIsImportOpen(true)} permissions={page.permissions} />
      <ProjectMaintenanceImportDialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        projects={page.projects}
        canImport={page.permissions.canCreate && page.permissions.canImport}
      />
      <ProjectMaintenanceStatisticCards statistics={page.statistics} isLoading={page.isLoading} />
      <ProjectMaintenanceTable
        filteredProjects={page.filteredProjects}
        hasActiveFilters={hasActiveFilters}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        permissions={page.permissions}
        projects={page.projects}
        query={page.query}
        statusFilter={page.statusFilter}
        onEditProject={(project) => setDrawerState({ mode: "edit", project })}
        onQueryChange={page.setQuery}
        onRefresh={page.refreshProjects}
        onStatusFilterChange={page.setStatusFilter}
        onToggleStatus={page.setPendingStatusProject}
        onViewProject={(project) => setDrawerState({ mode: "view", project })}
      />
      <ProjectMaintenanceDrawer
        key={`${drawerState?.mode ?? "closed"}-${drawerState?.project?.id ?? "new"}-${drawerVersion}`}
        initialValues={drawerState?.initialValues}
        isOpen={Boolean(drawerState)}
        mode={drawerState?.mode ?? "add"}
        onClose={closeDrawer}
        project={drawerState?.project}
      />
      <ModuleImportHistory moduleKey="project-maintenance" />
      <AppDialog
        isOpen={Boolean(page.pendingStatusProject)}
        isPending={page.isMutating}
        title={page.pendingStatusProject?.status === ProjectMaintenanceStatuses.Active ? "Deactivate project?" : "Activate project?"}
        description={
          page.pendingStatusProject?.status === ProjectMaintenanceStatuses.Active
            ? `${page.pendingStatusProject.projectName} will remain in history and references, but will no longer be active for normal selection.`
            : `${page.pendingStatusProject?.projectName ?? "This project"} will be available for normal selection again.`
        }
        confirmLabel={page.pendingStatusProject?.status === ProjectMaintenanceStatuses.Active ? "Deactivate" : "Activate"}
        tone={page.pendingStatusProject?.status === ProjectMaintenanceStatuses.Active ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusProject(null)}
        onConfirm={page.confirmProjectStatusChange}
      />
    </section>
  );
}
