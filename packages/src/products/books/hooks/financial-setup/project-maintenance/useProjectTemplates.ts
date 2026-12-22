"use client";

import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ProjectMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/project-maintenance/ProjectMaintenanceQueryKeys";
import {
  createProjectTemplate,
  deleteProjectTemplate,
  fetchProjectTemplates,
  updateProjectTemplate,
} from "@gr8books/frontend/products/books/services/financial-setup/project-maintenance/ProjectTemplateApi";
import type { ProjectTemplateFormValues } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useProjectTemplatesQuery(enabled = true) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);

  return useQuery({
    enabled: enabled && activeCompanyId !== null,
    queryFn: fetchProjectTemplates,
    queryKey: ProjectMaintenanceQueryKeys.templates(activeCompanyId),
    retry: false,
  });
}

export function useRefreshProjectTemplates() {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);

  return useCallback(
    () => queryClient.invalidateQueries({ queryKey: ProjectMaintenanceQueryKeys.templates(activeCompanyId) }),
    [activeCompanyId, queryClient],
  );
}

export function useProjectTemplateMutations() {
  const refresh = useRefreshProjectTemplates();
  const save = useMutation({
    mutationFn: ({ id, values }: { id?: string; values: ProjectTemplateFormValues }) =>
      id ? updateProjectTemplate(id, values) : createProjectTemplate(values),
    onSuccess: (_, { id }) => {
      void refresh();
      toast.success(id ? "Project template updated successfully." : "Project template created successfully.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not save the project template. Please try again.")),
  });
  const remove = useMutation({
    mutationFn: deleteProjectTemplate,
    onSuccess: () => {
      void refresh();
      toast.success("Project template deleted successfully.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not delete the project template. Please try again.")),
  });

  return { save, remove };
}
