import type { SpotlightTourStep } from "@gr8books/frontend/shared/types/tour/SpotlightTourTypes";
import { AccountingSetupHref } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupStatus";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { RecordGroupStepIds } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";

export const AccountingSetupSpotlightOpenEvent = "gr8booksneo:accounting-setup-spotlight-open";

/** One tour per screen. The six record group steps share "records": they are the same grid, so it is shown once. */
export type AccountingSetupTourId =
  | "start"
  | "chartUpload"
  | "chart"
  | "defaultAccounts"
  | "records"
  | "bankAccounts"
  | "parties"
  | "itemCategories"
  | "review";

/** "start" keeps the key of the first tour, so people who already finished it do not see it again. */
export const accountingSetupSpotlightStorageKey = (tourId: AccountingSetupTourId) =>
  `gr8booksneo.spotlightTutorial.${AccountingSetupHref}${tourId === "start" ? "" : `:${tourId}`}`;

export function accountingSetupTourId({
  showSteps,
  showOwnSteps,
  hasChart,
  currentStepId,
}: Pick<AccountingSetupWizard, "showSteps" | "showOwnSteps" | "hasChart" | "currentStepId">): AccountingSetupTourId {
  if (!showSteps) return "start";
  if (currentStepId === "chart") return showOwnSteps && !hasChart ? "chartUpload" : "chart";
  if (RecordGroupStepIds.some((id) => id === currentStepId)) return "records";
  if (currentStepId === "ITEM_CATEGORIES") return "itemCategories";
  if (currentStepId === "defaultAccounts" || currentStepId === "bankAccounts" || currentStepId === "parties") return currentStepId;
  return "review";
}

const intro = ["[data-spotlight-id='accounting-setup-step-intro']"];
const actions = ["[data-spotlight-id='accounting-setup-step-actions']"];
const table = ["[data-spotlight-id='accounting-setup-step-table']"];
const footer = ["[data-spotlight-id='accounting-setup-step-footer']"];

export const AccountingSetupSpotlightTours: Record<AccountingSetupTourId, SpotlightTourStep[]> = {
  start: [
    {
      key: "header",
      title: "Set up your accounting first",
      description: "Books needs a Chart of Accounts before you record transactions. This page walks you through it once.",
      selectors: ["[data-spotlight-id='accounting-setup-header']"],
    },
    {
      key: "steps",
      title: "Follow the steps",
      description: "The steps show where you are. Both charts follow the same steps: check the chart, choose default accounts, pick records, then add bank accounts and parties.",
      selectors: ["[data-spotlight-id='accounting-setup-steps']"],
    },
    {
      key: "standard",
      title: "Use the standard chart",
      description:
        "Start from a ready-made chart of accounts with its default and tax accounts filled in. You review them, pick which common records to add, and can edit everything later.",
      selectors: ["[data-spotlight-id='accounting-setup-standard']"],
    },
    {
      key: "own",
      title: "Or bring your own chart",
      description:
        "Upload your existing chart from any Excel file, even an export from your old system. Your account codes are kept. AI maps the columns, then suggests which accounts the modules should use and which records to create. You review each step before it is saved.",
      selectors: ["[data-spotlight-id='accounting-setup-own']"],
    },
  ],
  chartUpload: [
    {
      key: "intro",
      title: "Upload your chart",
      description: "Use any Excel workbook, such as an export from your old system. AI finds your chart, bank accounts and parties and maps the columns.",
      selectors: intro,
    },
    {
      key: "upload",
      title: "Drop your file here",
      description: "Every sheet is read. Only column names and a few sample rows are sent to AI. Review the chart preview that appears below.",
      selectors: actions,
    },
    {
      key: "footer",
      title: "Save the chart",
      description: "Nothing is saved until you choose Save chart. Back returns to the choice of chart.",
      selectors: footer,
    },
  ],
  chart: [
    {
      key: "intro",
      title: "Check your Chart of Accounts",
      description: "This chart is already saved. You can change it here or later in Chart of Accounts. To choose another chart, use Start over.",
      selectors: intro,
    },
    {
      key: "toolbar",
      title: "Find and add accounts",
      description: "Search by code or title, filter by group or type, or show only accounts with issues. Add account creates a new one.",
      selectors: actions,
    },
    {
      key: "table",
      title: "Edit accounts in place",
      description:
        "Use the row icons to edit or move, add an account under a group, deactivate or delete. You can also drag a posting account onto a group. An account in use cannot be deleted.",
      selectors: table,
    },
    {
      key: "footer",
      title: "Continue to Default Accounts",
      description: "When the chart looks right, continue. The next step chooses the account each module uses.",
      selectors: footer,
    },
  ],
  defaultAccounts: [
    {
      key: "intro",
      title: "Choose your Default Accounts",
      description:
        "Each module posts to these accounts: cash, discounts, item categories, parties and taxes. This step cannot be skipped. The next steps open when every account marked * is saved.",
      selectors: intro,
    },
    {
      key: "form",
      title: "Check each account",
      description: "Suggestions only fill empty fields. A suggestion that would replace an account you chose waits for you to apply it.",
      selectors: table,
    },
    {
      key: "footer",
      title: "Save and continue",
      description: "Saving stores the Default Accounts now and opens the next step.",
      selectors: footer,
    },
  ],
  records: [
    {
      key: "intro",
      title: "Pick the records to create",
      description: "These steps list common types the modules use. Keep the rows you want. Nothing is saved until Finish, and the same grid is used for each type.",
      selectors: intro,
    },
    {
      key: "toolbar",
      title: "Search, add or upload",
      description: "Search and filter the rows, add one by hand, or upload your own list where offered.",
      selectors: actions,
    },
    {
      key: "table",
      title: "Review each row",
      description: "Tick the rows to create and complete their accounts. A row that needs attention shows what is missing.",
      selectors: table,
    },
    {
      key: "footer",
      title: "Continue or skip",
      description: "Continue keeps your choice. Skip, add none creates no rows of this type.",
      selectors: footer,
    },
  ],
  bankAccounts: [
    {
      key: "intro",
      title: "Add your bank accounts",
      description: "Accounts of your Cash in Bank Group are listed first. Only complete rows are saved. You can skip this step and add banks later.",
      selectors: intro,
    },
    {
      key: "toolbar",
      title: "Add rows",
      description: "Add a row by hand, take rows from your workbook, or import another file.",
      selectors: actions,
    },
    {
      key: "table",
      title: "Complete each row",
      description: "Enter each account number. A row without one is not saved. Point at an icon in a row to see what it needs.",
      selectors: table,
    },
    {
      key: "footer",
      title: "Save, then continue",
      description: "Review and save stores the complete rows. Continue moves on, and Skip for now leaves banks for later.",
      selectors: footer,
    },
  ],
  parties: [
    {
      key: "intro",
      title: "Import your parties",
      description: "Suppliers, customers, employees and members. Their receivable and payable accounts come from your Default Accounts. You can skip this step.",
      selectors: intro,
    },
    {
      key: "sources",
      title: "Choose where they come from",
      description: "Review the parties found in your workbook, or open the party import to use the Parties template or paste rows.",
      selectors: actions,
    },
    {
      key: "footer",
      title: "Continue",
      description: "Parties are saved when you import them. Finish does not create them again.",
      selectors: footer,
    },
  ],
  itemCategories: [
    {
      key: "intro",
      title: "Set up item categories",
      description: "Each category links to its inventory, sales, cost of sales and expense accounts. Nothing is saved until Finish.",
      selectors: intro,
    },
    {
      key: "toolbar",
      title: "Select, add or upload",
      description: "Search, select or clear categories, and add your own. New accounts are created at Finish only when you approve them.",
      selectors: actions,
    },
    {
      key: "tree",
      title: "Review the tree",
      description: "Expand a category to see its subcategories and accounts. Tick the top-level categories to create.",
      selectors: table,
    },
    {
      key: "footer",
      title: "Continue",
      description: "Continue keeps your choice, or skip to create no categories.",
      selectors: footer,
    },
  ],
  review: [
    {
      key: "intro",
      title: "Review and finish",
      description: "The chart, Default Accounts, bank accounts and parties are already saved. Finish creates the rows you kept in the other steps.",
      selectors: intro,
    },
    {
      key: "summary",
      title: "Check the summary",
      description: "Each line shows what will be created. Use its link to go back to that step and change it.",
      selectors: table,
    },
    {
      key: "footer",
      title: "Finish setup",
      description: "If some rows fail, the saved ones stay saved and setup stays open. You can retry only the failed rows or skip them.",
      selectors: footer,
    },
  ],
};
