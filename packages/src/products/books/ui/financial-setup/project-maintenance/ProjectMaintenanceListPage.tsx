"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { useCallback, useState } from "react";
import { ProjectMaintenanceStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectMaintenanceConstants";
import { ProjectMaintenanceTabs } from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectTemplateConstants";
import { useProjectMaintenanceListPage } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenanceListPage";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import type { ProjectMaintenanceDrawerState } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import type { ProjectMaintenanceTab, ProjectTemplateDrawerState } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceDrawer";
import { ProjectMaintenanceHeader } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceHeader";
import { ProjectMaintenanceStatisticCards } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceStatisticCards";
import { ProjectMaintenanceTable } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceTable";
import { ProjectMaintenanceImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceImportDialog";
import { ProjectTemplatesPanel } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectTemplatesPanel";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";

export function ProjectMaintenanceListPage() {
  const page = useProjectMaintenanceListPage();
  const [activeTab, setActiveTab] = useState<ProjectMaintenanceTab>("projects");
  const [templateDrawerState, setTemplateDrawerState] = useState<ProjectTemplateDrawerState>(null);
  const [isTemplateImportOpen, setIsTemplateImportOpen] = useState(false);
  const isTemplatesTab = activeTab === "templates";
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
      <ProjectMaintenanceHeader
        addLabel={isTemplatesTab ? "New Template" : undefined}
        importLabel={isTemplatesTab ? "Upload Templates" : undefined}
        onAdd={isTemplatesTab ? () => setTemplateDrawerState({ mode: "add" }) : openAddDrawer}
        onImport={() => (isTemplatesTab ? setIsTemplateImportOpen(true) : setIsImportOpen(true))}
        permissions={page.permissions}
      />
      <ModuleTabs activeTab={activeTab} ariaLabel="Project maintenance views" tabs={ProjectMaintenanceTabs} onTabChange={setActiveTab} />
      <ProjectMaintenanceImportDialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        projects={page.projects}
        canImport={page.permissions.canCreate && page.permissions.canImport}
      />
      {isTemplatesTab ? (
        <ProjectTemplatesPanel
          drawerState={templateDrawerState}
          isImportOpen={isTemplateImportOpen}
          onDrawerStateChange={setTemplateDrawerState}
          onImportClose={() => setIsTemplateImportOpen(false)}
        />
      ) : (
        <>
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
          <ModuleImportHistory moduleKey="project-maintenance" />
        </>
      )}
      <ProjectMaintenanceDrawer
        key={`${drawerState?.mode ?? "closed"}-${drawerState?.project?.id ?? "new"}-${drawerVersion}`}
        initialValues={drawerState?.initialValues}
        isOpen={Boolean(drawerState)}
        mode={drawerState?.mode ?? "add"}
        onClose={closeDrawer}
        project={drawerState?.project}
      />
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
