import type { SpotlightTourStep } from "@gr8books/frontend/shared/types/tour/SpotlightTourTypes";
import { ChartsOfAccountsHref } from "@gr8books/frontend/products/books/constants/financial-maintenance/charts-of-accounts/ChartsOfAccountsConstants";

export const MaintenanceSpotlightTutorialOpenEvent = "gr8booksneo:maintenance-spotlight-open";

export const MaintenanceAddSpotlightTutorialOpenEvent = "gr8booksneo:maintenance-add-spotlight-open";
export const MaintenanceAddDrawerSpotlightTutorialOpenEvent = "gr8booksneo:module-drawer-spotlight-open";
export const MaintenanceAddDrawerSpotlightTutorialCloseEvent = "gr8booksneo:module-drawer-spotlight-close";

type MaintenanceSpotlightTutorialConfig = {
  readonly addMode: "drawer" | "none" | "route";
  readonly href: string;
  readonly includeCreateStep?: boolean;
  readonly includeFiltersStep?: boolean;
  readonly includeImportStep?: boolean;
  readonly includeRecordActionSteps?: boolean;
  readonly includeTableStep?: boolean;
  readonly label: string;
};

export const MaintenanceSpotlightTutorialConfigs: readonly MaintenanceSpotlightTutorialConfig[] = [
  {
    href: "/books/financial-maintenance/discount-maintenance",
    addMode: "drawer",
    label: "Discount Maintenance",
  },
  {
    href: "/books/financial-maintenance/responsibility-center",
    addMode: "drawer",
    label: "Responsibility Center",
  },
  {
    href: "/books/financial-maintenance/terms-maintenance",
    addMode: "drawer",
    includeImportStep: true,
    includeRecordActionSteps: true,
    label: "Terms Maintenance",
  },
  {
    href: "/books/item-management/inventory-transaction-type",
    addMode: "drawer",
    label: "Inventory Transaction Type",
  },
  {
    href: "/books/financial-maintenance/payment-type",
    addMode: "drawer",
    label: "Payment Type",
  },
  {
    href: "/books/item-management/items",
    addMode: "route",
    label: "Items",
  },
  {
    href: "/books/item-management/item-bundles",
    addMode: "route",
    label: "Item Bundles",
  },
  {
    href: "/books/item-management/item-category",
    addMode: "drawer",
    label: "Item Category",
  },
  {
    href: "/books/party-management",
    addMode: "route",
    label: "Party Management",
  },
  {
    href: "/books/warehouse-management/warehouses",
    addMode: "drawer",
    label: "Warehouse Management",
  },
  {
    href: "/books/item-management/item-variations",
    addMode: "none",
    label: "Item Variations",
  },
  {
    href: "/books/item-management/unit-of-measurement",
    addMode: "none",
    label: "Unit of Measurement",
  },
  {
    href: "/books/item-management/item-promotions",
    addMode: "none",
    label: "Item Promotions",
  },
  {
    href: "/books/item-management/item-price-lists",
    addMode: "none",
    label: "Item Price List",
  },
  {
    href: "/books/warehouse-management/warehouse-access",
    addMode: "none",
    label: "Warehouse Access",
  },
  {
    href: "/books/warehouse-management/warehouse-storage",
    addMode: "none",
    label: "Warehouse Storages",
  },
  {
    href: "/books/warehouse-management/warehouse-transfers",
    addMode: "none",
    label: "Warehouse Transfers",
  },
  {
    href: "/books/warehouse-management/warehouse-inventory-stock",
    addMode: "none",
    includeCreateStep: false,
    label: "Warehouse Inventory Stock",
  },
  {
    href: "/books/cash-disbursement/cash-voucher",
    addMode: "none",
    label: "Cash Voucher",
  },
  {
    href: "/books/cash-disbursement/disbursement-voucher",
    addMode: "none",
    label: "Disbursement Voucher",
  },
  {
    href: "/books/cash-disbursement/cash-advance",
    addMode: "none",
    label: "Cash Advance",
  },
  {
    href: "/books/cash-disbursement/cash-advance-multiple-entry",
    addMode: "none",
    label: "Cash Advance Multiple Entry",
  },
  {
    href: "/books/cash-disbursement/petty-cash-voucher",
    addMode: "none",
    label: "Petty Cash Voucher",
  },
  {
    href: "/books/cash-disbursement/petty-cash-replenishment",
    addMode: "none",
    label: "Petty Cash Replenishment",
  },
  {
    href: "/books/cash-disbursement/revolving-fund",
    addMode: "none",
    label: "Revolving Fund",
  },
  {
    href: "/books/cash-disbursement/revolving-fund-replenishment",
    addMode: "none",
    label: "Revolving Replenishment",
  },
  {
    href: "/books/cash-disbursement/advances-to-suppliers",
    addMode: "none",
    label: "Advances to Suppliers",
  },
  {
    href: "/books/cash-disbursement/request-for-payment",
    addMode: "none",
    label: "Request for payment",
  },
  {
    href: "/books/cash-receipt/official-receipt",
    addMode: "none",
    label: "Official Receipt",
  },
  {
    href: "/books/cash-receipt/acknowledgement-receipt",
    addMode: "none",
    label: "Acknowledgement Receipt",
  },
  {
    href: "/books/cash-receipt/collection-receipt",
    addMode: "none",
    label: "Collection Receipt",
  },
  {
    href: "/books/cash-receipt/provisional-receipt",
    addMode: "none",
    label: "Provisional Receipt",
  },
  {
    href: "/books/sales/sales-journal",
    addMode: "none",
    label: "Sales Journal",
  },
  {
    href: "/books/inventory/material-request",
    addMode: "none",
    label: "Material Request",
  },
  {
    href: "/books/purchasing/purchase-request",
    addMode: "none",
    label: "Purchase Request",
  },
  {
    href: "/books/system-administration/approval-management",
    addMode: "none",
    label: "Approval Management",
  },
  {
    href: "/books/system-administration/audit-trail",
    addMode: "none",
    includeCreateStep: false,
    label: "Audit Trail",
  },
  {
    href: "/books/system-administration/transaction-number-setup",
    addMode: "none",
    label: "Transaction Number Setup",
  },
  {
    href: "/books/system-administration/multi-currency-setup",
    addMode: "none",
    label: "Multi-Currency Setup",
  },
  {
    href: "/books/others/beginning-balance-uploader",
    addMode: "none",
    label: "Beginning Balance Uploader",
  },
];

export const MaintenanceAddSpotlightTutorialConfigs: readonly MaintenanceSpotlightTutorialConfig[] = [
  ...MaintenanceSpotlightTutorialConfigs.filter((config) => config.addMode !== "none"),
  {
    href: ChartsOfAccountsHref,
    addMode: "route",
    label: "Chart of Accounts",
  },
];

export function getMaintenanceSpotlightTutorialConfig(href: string) {
  return MaintenanceSpotlightTutorialConfigs.find((config) => config.href === href) ?? null;
}

export function getMaintenanceAddSpotlightTutorialConfig(href: string) {
  return MaintenanceAddSpotlightTutorialConfigs.find((config) => href === `${config.href}/add`) ?? null;
}

export function createMaintenanceSpotlightTutorialStorageKey(href: string) {
  return `gr8booksneo.spotlightTutorial.v1.${href}`;
}

export function createMaintenanceSpotlightTutorialSteps(
  label: string,
  includeCreateStep = true,
  includeFiltersStep = true,
  includeTableStep = true,
  includeImportStep = false,
  includeRecordActionSteps = false,
  hasRecordActions = false,
  hasRecordEditAction = false,
  hasRecordStatusAction = false,
): readonly SpotlightTourStep[] {
  const steps: SpotlightTourStep[] = [
    {
      key: "header",
      title: `Start with ${label}`,
      description: "Use this page to review the module purpose and keep its main actions close at hand.",
      selectors: ["main h1", "main"],
    },
  ];

  if (includeCreateStep) {
    steps.push({
      key: "create",
      title: "Start a New Record",
      description: "Use the primary action to add another record when your operational setup changes.",
      selectors: [
        "[data-spotlight-id='maintenance-create-record']",
        "main a[href$='/add']",
        "main button[class*='bg-coralpink']",
        "main button[class*='bg-darknavy']",
        "main button",
      ],
    });
  }

  if (includeImportStep) {
    steps.push({
      key: "import",
      title: "Import Existing Records",
      description: "Use Import when you need to bring in prepared records from a spreadsheet or copied table data.",
      selectors: ["[data-spotlight-id='maintenance-import-records']", "main button[aria-label='Import']"],
    });
  }

  if (includeFiltersStep) {
    steps.push({
      key: "filters",
      title: "Narrow the Records Quickly",
      description: "Use search and filters to focus the list before reviewing or updating records.",
      selectors: ["[data-spotlight-id='maintenance-table-filters']", "main input[type='search']", "main select"],
    });

    steps.push({
      key: "table-options",
      title: "Use Additional Table Options",
      description: "Save column visibility preferences, export records, or refresh the list when you need the latest setup data.",
      selectors: [
        "[data-spotlight-id='maintenance-table-options']",
        "main button[aria-label='Columns']",
        "main button[aria-label='Export']",
        "main button[aria-label='Refresh']",
      ],
    });
  }

  if (includeTableStep) {
    steps.push({
      key: "table",
      title: "Manage Records from the Table",
      description: "Review the available setup records and use their actions to open, edit, or update the entries you need.",
      selectors: ["[data-spotlight-id='maintenance-table']", "main table"],
    });
  }

  if (includeRecordActionSteps) {
    if (hasRecordActions) {
      steps.push({
        key: "record-view",
        title: "Review a Record",
        description: "Use View to inspect an existing record without changing its saved details.",
        selectors: ["[data-spotlight-id='maintenance-record-view']", "[data-spotlight-id='maintenance-record-actions']"],
      });

      if (hasRecordEditAction) {
        steps.push({
          key: "record-edit",
          title: "Edit an Existing Record",
          description: "Use Edit when the selected record needs updated setup details.",
          selectors: ["[data-spotlight-id='maintenance-record-edit']", "[data-spotlight-id='maintenance-record-actions']"],
        });
      }

      if (hasRecordStatusAction) {
        steps.push({
          key: "record-status",
          title: "Activate or Deactivate Records",
          description:
            "Use the status action to activate records that should be available, or deactivate records that should no longer be selected.",
          selectors: ["[data-spotlight-id='maintenance-record-status']", "[data-spotlight-id='maintenance-record-actions']"],
        });
      }
    } else {
      steps.push({
        key: "empty-records",
        title: "Start with Your First Record",
        description:
          "There are no rows to edit or activate yet. Add a record first, or import prepared records when you already have setup data.",
        selectors: [
          "[data-spotlight-id='maintenance-create-record']",
          "[data-spotlight-id='maintenance-import-records']",
          "[data-spotlight-id='maintenance-empty-records']",
          "main table",
        ],
      });
    }
  }

  return steps;
}

export function createMaintenanceAddSpotlightTutorialSteps(label: string): readonly SpotlightTourStep[] {
  return [
    {
      key: "header",
      title: `Add a New ${label} Record`,
      description: "Use this form to create another maintenance record and keep your operational setup complete.",
      selectors: ["main h1", "main h2"],
    },
    {
      key: "form",
      title: "Complete the Setup Details",
      description: "Fill in the required fields and review the available options before saving the new record.",
      selectors: ["main form"],
    },
    {
      key: "fields",
      title: "Review the Important Fields",
      description: "Use the available inputs, selections, and notes to capture the information needed by this module.",
      selectors: ["main form input", "main form select", "main form textarea"],
    },
    {
      key: "save",
      title: "Save the New Record",
      description: "Submit the form when the setup details are ready. You can return to the list afterward to review the new entry.",
      selectors: ["main button[type='submit']", "main form button[type='submit']"],
    },
  ];
}

export function createMaintenanceDrawerSpotlightTutorialSteps(
  label: string,
  includeImportStep = false,
  includeRecordActionSteps = false,
  hasRecordActions = false,
  hasRecordEditAction = false,
  hasRecordStatusAction = false,
): readonly SpotlightTourStep[] {
  return [
    ...createMaintenanceSpotlightTutorialSteps(
      label,
      true,
      true,
      true,
      includeImportStep,
      includeRecordActionSteps,
      hasRecordActions,
      hasRecordEditAction,
      hasRecordStatusAction,
    ),
    ...createMaintenanceAddDrawerSpotlightTutorialSteps(label),
  ];
}

export function createMaintenanceAddDrawerSpotlightTutorialSteps(label: string): readonly SpotlightTourStep[] {
  return [
    {
      key: "add-drawer",
      title: `Add a New ${label} Record`,
      description:
        "The Add drawer keeps the new maintenance record close to the list so you can complete the setup without leaving the module.",
      selectors: ["[data-spotlight-id='module-drawer']"],
    },
    {
      key: "add-drawer-fields",
      title: "Complete the Setup Details",
      description: "Fill in the required fields and review the available options for the new maintenance record.",
      selectors: ["[data-spotlight-id='module-drawer-fields']"],
    },
    {
      key: "add-drawer-save",
      title: "Save the New Record",
      description: "Save the drawer when the setup information is ready. The new entry will appear back in the maintenance list.",
      selectors: ["[data-spotlight-id='module-drawer-save']"],
    },
  ];
}
