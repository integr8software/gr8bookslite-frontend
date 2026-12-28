"use client";

import { AlertCircle } from "lucide-react";
import { useState } from "react";
import { filterProjectTemplates } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectTemplateData";
import { useProjectTemplateMutations, useProjectTemplatesQuery } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectTemplates";
import type { ProjectTemplate, ProjectTemplateDrawerState } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";
import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";
import { ProjectTemplateDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectTemplateDrawer";
import { ProjectTemplateImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectTemplateImportDialog";
import { ProjectTemplateTable } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectTemplateTable";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function ProjectTemplatesPanel({
  drawerState,
  isImportOpen,
  onDrawerStateChange,
  onImportClose,
}: {
  drawerState: ProjectTemplateDrawerState;
  isImportOpen: boolean;
  onDrawerStateChange: (state: ProjectTemplateDrawerState) => void;
  onImportClose: () => void;
}) {
  const templatesQuery = useProjectTemplatesQuery();
  const { remove } = useProjectTemplateMutations();
  const [query, setQuery] = useState("");
  const [pendingDelete, setPendingDelete] = useState<ProjectTemplate | null>(null);
  const templates = templatesQuery.data?.templates ?? [];
  const editedTemplate = drawerState?.mode === "edit" ? drawerState.template : undefined;

  return (
    <>
      {templatesQuery.isError ? (
        <div role="alert" className="flex gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{getApiErrorMessage(templatesQuery.error, "Could not load project templates. Refresh to try again.")}</span>
        </div>
      ) : null}
      <ProjectTemplateTable
        canUpdate={templatesQuery.data?.permissions.canUpdate ?? false}
        isLoading={templatesQuery.isLoading}
        isRefreshing={templatesQuery.isFetching && !templatesQuery.isLoading}
        lastSyncedAt={templatesQuery.dataUpdatedAt}
        query={query}
        templates={filterProjectTemplates(templates, query)}
        onDelete={setPendingDelete}
        onEdit={(template) => onDrawerStateChange({ mode: "edit", template })}
        onQueryChange={setQuery}
        onRefresh={() => void templatesQuery.refetch()}
      />
      <ModuleImportHistory moduleKey="project-template" />
      <ProjectTemplateDrawer
        key={drawerState ? (editedTemplate?.id ?? "new") : "closed"}
        existing={templates}
        isOpen={Boolean(drawerState)}
        template={editedTemplate}
        onClose={() => onDrawerStateChange(null)}
      />
      <ProjectTemplateImportDialog existing={templates} isOpen={isImportOpen} onClose={onImportClose} />
      <AppDialog
        isOpen={Boolean(pendingDelete)}
        isPending={remove.isPending}
        title="Delete project template?"
        description={`${pendingDelete?.templateName ?? "This template"} will be permanently deleted. Projects already created from it will not change.`}
        confirmLabel="Delete"
        pendingLabel="Deleting..."
        tone="danger"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          return remove
            .mutateAsync(pendingDelete.id)
            .then(() => setPendingDelete(null))
            .catch(() => undefined);
        }}
      />
    </>
  );
}
