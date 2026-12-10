import { MainModuleCatalogHelperText } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { MainNavigationScope, MainSearchItem } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import { ModuleHelpArticles } from "@gr8books/frontend/shared/data/help/ModuleHelpData";
import type { ModuleHelpArticle } from "@gr8books/frontend/shared/types/module/ModuleHelpTypes";

const AccountingPaths = [
  "/books/financial-setup",
  "/books/cash-receipts",
  "/books/cash-disbursements",
  "/books/accounts-payable",
  "/books/general-journal",
  "/books/sales",
  "/books/purchasing",
  "/books/reports-and-analytics/financial-reports",
  "/books/reports-and-analytics/accounting-books-journals",
  "/books/reports-and-analytics/receivables-collections",
  "/books/reports-and-analytics/payables-disbursements",
];

const InventoryPaths = [
  "/books/item-management",
  "/books/warehouse-management",
  "/books/inventory",
  "/books/reports-and-analytics/inventory-reports",
];

const ModuleSteps: Record<string, string[]> = {
  "/books/cash-receipts/official-receipt": [
    "Select the customer and payment details, then enter the amount and related invoice or reference before saving the receipt.",
    "Review the receipt status and reference in collection and receivable reports.",
  ],
  "/books/cash-receipts/collection-receipt": [
    "Record the customer, collection date, payment method, and amount with the related billing reference.",
    "Review the collection status before checking customer balances and cash reports.",
  ],
  "/books/cash-disbursements/cash-voucher": [
    "Enter the payee, cash purpose, amount, and supporting details before saving the voucher.",
    "Check its review status and include the payment in cash monitoring and disbursement reports.",
  ],
  "/books/accounts-payable/accounts-payable-voucher": [
    "Review the supplier and payable details, enter the obligation and supporting lines, then save the voucher for the available review or approval steps.",
    "Use the voucher list and payable reports to follow outstanding amounts before recording payment in Cash Disbursement.",
  ],
  "/books/cash-disbursements/disbursement-voucher": [
    "Choose the payee and payment type, enter the amount and accounting details, then save the voucher for review.",
    "Check the voucher status and payment reference before using it in cash and payable reporting.",
  ],
  "/books/general-journal/journal-voucher": [
    "Enter the journal date, reference, and debit and credit lines for a manual adjustment.",
    "Review the entry and its approval status before checking the accounting books and financial reports.",
  ],
  "/books/sales/sales-order": [
    "Review the customer, items or services, quantities, prices, and terms before saving the order.",
    "Follow the order status before creating the available billing or invoice document.",
  ],
  "/books/sales/sales-invoice": [
    "Enter the customer, invoice details, and billed lines; review totals and terms before saving.",
    "Use Cash Receipt to record a later collection, then review receivables and sales reports.",
  ],
  "/books/purchasing/purchase-request": [
    "Enter the requested items or services, quantities, and purpose, then save the request for the available review steps.",
    "Use the request as the starting point for canvassing or purchase ordering when those modules are available.",
  ],
  "/books/purchasing/canvass-form": [
    "Record supplier canvass details for the requested purchase and compare the available offers.",
    "Review the selected supplier and terms before moving to a purchase order.",
  ],
  "/books/purchasing/purchase-order": [
    "Choose the supplier, items or services, quantities, prices, and terms; review the order before saving.",
    "Follow the order status and record arrived items in the available inventory receiving document.",
  ],
  "/books/inventory/receiving-report": [
    "Select the supplier or source, warehouse, and received items. Check quantities and item details against the delivery before saving.",
    "Review the report status and use the warehouse stock view to confirm the recorded receipt.",
  ],
  "/books/inventory/goods-receipt": [
    "Choose the warehouse and receipt type, then enter the items and quantities received.",
    "Review the document and confirm the movement in warehouse stock or inventory reports.",
  ],
  "/books/inventory/material-request": [
    "Enter the requested items, units, quantities, and remarks in the Data Entry table.",
    "Check available stock and required lines, then save the request for the next picking or issue step.",
  ],
  "/books/inventory/pick-list": [
    "Review the request or source document and select the items and quantities to pick.",
    "Check the warehouse and picked quantities before the goods are issued or delivered.",
  ],
  "/books/inventory/goods-issue": [
    "Choose the warehouse and issue type, then enter the items and quantities leaving stock.",
    "Review the issue and confirm the movement in warehouse stock or inventory reports.",
  ],
  "/books/inventory/delivery-receipt": [
    "Enter the recipient, source document, and delivered items and quantities.",
    "Review the delivery details and save the receipt for tracking and follow-up.",
  ],
  "/books/inventory/inventory-count": [
    "Choose the warehouse and record the physical quantities counted for each item.",
    "Review differences against recorded stock and follow your approval process before relying on updated balances.",
  ],
  "/books/warehouse-management/warehouse-transfers": [
    "Choose the source and destination warehouse locations, then enter the items and transfer quantities.",
    "Review the transfer status and check stock at both locations after the movement is recorded.",
  ],
  "/books/warehouse-management/warehouse-inventory-stock": [
    "Select a warehouse and review item availability, balances, and recorded movements.",
    "Use the underlying receipt, issue, transfer, and count documents to investigate differences.",
  ],
  "/books/reports-and-analytics/financial-reports": [
    "Select the financial statement and reporting period you need to review.",
    "Check that source documents and manual journals have reached the expected status before relying on the totals.",
  ],
  "/books/reports-and-analytics/inventory-reports": [
    "Select the report and filters for the warehouse, item, and period you need to review.",
    "Compare balances and movements with the underlying receiving, issue, transfer, and count documents.",
  ],
};

const ScopePrefix: Record<MainNavigationScope, string> = {
  company: "/books/",
  workspace: "/workspace/",
  master: "/master/",
  account: "/account/",
};

export function getMainLayoutHelpArticles(
  scope: MainNavigationScope,
  navigationItems: MainSearchItem[],
): ModuleHelpArticle[] {
  const availableItems = navigationItems.filter((item) => item.href.startsWith(ScopePrefix[scope]));
  const availablePaths = availableItems.map((item) => item.href);
  const curatedArticles = ModuleHelpArticles.filter((article) =>
    isAvailableArticle(article, scope, availablePaths),
  ).map((article) => ({
    ...article,
    section: isProcessArticle(article) ? "Processes" : findSection(article.path, availableItems),
  })).sort((first, second) => Number(isProcessArticle(second)) - Number(isProcessArticle(first)));

  const documentedPaths = new Set(curatedArticles.map((article) => article.path));
  const moduleArticles = availableItems
    .filter((item) => !documentedPaths.has(item.href))
    .filter((item, index, items) => items.findIndex((candidate) => candidate.href === item.href) === index)
    .map((item): ModuleHelpArticle => ({
      key: `help-module-${item.key}`,
      title: item.label,
      path: item.href,
      summary: MainModuleCatalogHelperText[item.key] ?? `Work with ${item.label.toLowerCase()} records.`,
      content: ModuleSteps[item.href] ?? [
        `Open ${item.label} from ${item.section} in the sidebar for the active company and branch. Review the list and select a record to see its details.`,
        "Use the actions shown for your role to create, update, review, or export records where supported.",
      ],
      relatedKeys: [],
      section: item.section,
    }));

  const articles = [...curatedArticles, ...moduleArticles];
  return articles.length ? articles : [{
    key: "help-no-available-modules",
    title: "Help manual",
    path: ScopePrefix[scope].slice(0, -1),
    summary: "No module guides are available in this area.",
    content: ["Switch to a company or area with module access, or ask an administrator to review your subscription and permissions."],
    relatedKeys: [],
    section: "Help",
  }];
}

function isAvailableArticle(
  article: ModuleHelpArticle,
  scope: MainNavigationScope,
  availablePaths: string[],
) {
  if (article.key === "help-maintenance" || article.key === "help-workspace") return false;
  if (!article.path.startsWith(ScopePrefix[scope])) return false;
  if (scope === "company" && article.key === "help-maintenance-financial") {
    return availablePaths.some((path) => AccountingPaths.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)));
  }
  if (scope === "company" && article.key === "help-inventory") {
    return availablePaths.some((path) => InventoryPaths.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)));
  }
  return availablePaths.some((path) => path === article.path || path.startsWith(`${article.path}/`));
}

function isProcessArticle(article: ModuleHelpArticle) {
  return article.key === "help-maintenance-financial" || article.key === "help-inventory";
}

function findSection(path: string, items: MainSearchItem[]) {
  return items.find((item) => item.href === path || item.href.startsWith(`${path}/`))?.section ?? "Other";
}
