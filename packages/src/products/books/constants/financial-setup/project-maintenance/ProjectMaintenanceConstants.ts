import type { SortingState, VisibilityState } from "@tanstack/react-table";
import type {
  ProjectMaintenance,
  ProjectMaintenanceStatus,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const ProjectMaintenanceHref = getModuleRoute("PJM");

export const ProjectMaintenanceApiPath = "/financial-setup/project-maintenance";

export const ProjectMaintenanceParentLabel = "Project master data";

export const ProjectMaintenanceTitle = "Projects";

export const ProjectMaintenanceDescription = "Maintain project records used across company transactions and reports.";

export const ProjectMaintenanceDrawerFormId = "project-maintenance-drawer-form";

export const ProjectMaintenanceTablePaginationStorageKey = "maintenance:project-maintenance";

export const ProjectMaintenanceTableColumns = [
  {
    key: "projectCode",
    label: "Project Code",
    size: 150,
    className: "",
  },
  {
    key: "projectName",
    label: "Project Name",
    size: 260,
    className: "",
  },
  {
    key: "projectBudget",
    label: "Project Budget",
    size: 170,
    className: "",
  },
  {
    key: "address",
    label: "Address",
    size: 260,
    className: "",
  },
  {
    key: "projectManager",
    label: "Project Manager",
    size: 200,
    className: "",
  },
  {
    key: "description",
    label: "Description",
    size: 280,
    className: "",
  },
  {
    key: "createdBy",
    label: "Created By",
    size: 160,
    className: "",
  },
  {
    key: "createdAt",
    label: "Date Created",
    size: 220,
    className: "",
  },
  {
    key: "updatedBy",
    label: "Updated By",
    size: 160,
    className: "",
  },
  {
    key: "updatedAt",
    label: "Date Modified",
    size: 220,
    className: "",
  },
  {
    key: "status",
    label: "Status",
    size: 140,
    className: "text-center",
  },
  {
    label: "Action",
    size: 168,
    className: "text-center",
  },
] as const;

export const ProjectMaintenanceTablePreferencesStorageKey = "gr8booksneo:project-maintenance:table-preferences";
export const ProjectMaintenanceTablePreferencesModuleKey = "maintenance:project-maintenance";
export const ProjectMaintenanceDefaultColumnOrder = ProjectMaintenanceTableColumns.map((column) =>
  "key" in column ? column.key : "actions",
);
export const ProjectMaintenanceDefaultColumnVisibility: VisibilityState = {
  projectManager: false,
  description: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const ProjectMaintenanceDefaultSorting: SortingState = [{ id: "projectName", desc: false }];

export const ProjectMaintenanceExportColumns: ModuleTableExportColumn<ProjectMaintenance>[] = [
  ...ProjectMaintenanceTableColumns.flatMap((column) =>
    "key" in column
      ? [
          {
            header: column.label,
            id: column.key,
            value: column.key,
          },
        ]
      : [],
  ),
];

export const ProjectMaintenanceStatuses = {
  Active: "Active",
  Inactive: "Inactive",
} as const satisfies Record<string, ProjectMaintenanceStatus>;

export const ProjectMaintenanceStatusOptions = [
  ProjectMaintenanceStatuses.Active,
  ProjectMaintenanceStatuses.Inactive,
] as const satisfies readonly ProjectMaintenanceStatus[];

export const ProjectMaintenanceActionCopy = {
  add: {
    title: "New Project",
    description: "Create a project record for company transactions and reporting.",
  },
  edit: {
    title: "Edit Project",
    description: "Update the project details used across company operations.",
  },
  view: {
    title: "View Project",
    description: "Review the configured project details before making changes.",
  },
} as const;
