import type { SpotlightTourStep } from "@gr8books/frontend/shared/types/tour/SpotlightTourTypes";
import { AccountingSetupHref } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupStatus";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { RecordGroupStepIds } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";

export const AccountingSetupSpotlightOpenEvent = "gr8booksneo:accounting-setup-spotlight-open";

/** One tour per screen. The six record group steps share "records": they are the same grid, so it is shown once. */
export type AccountingSetupTourId =
  | "start"
  | "chartUpload"
  | "chartPreview"
  | "chart"
  | "defaultAccounts"
  | "records"
  | "bankAccounts"
  | "parties"
  | "itemCategories"
  | "review";

/**
 * "start" keeps the key of the first tour, so people who already finished it do not see it again. Tours whose text depends on the
 * chosen chart have a key per chart, so starting over with the other chart shows its own tour.
 */
export const accountingSetupSpotlightStorageKey = (tourId: AccountingSetupTourId, ownChart: boolean) => {
  const chart = ownChart && tourId !== "start" && tourId !== "chartUpload" && tourId !== "chartPreview" ? ":own" : "";
  return `gr8booksneo.spotlightTutorial.${AccountingSetupHref}${tourId === "start" ? "" : `:${tourId}`}${chart}`;
};

export function accountingSetupTourId({
  showSteps,
  showOwnSteps,
  hasChart,
  currentStepId,
  workbook,
  chartRows,
}: Pick<AccountingSetupWizard, "showSteps" | "showOwnSteps" | "hasChart" | "currentStepId" | "workbook" | "chartRows">): AccountingSetupTourId {
  if (!showSteps) return "start";
  if (currentStepId === "chart") {
    if (!showOwnSteps || hasChart) return "chart";
    // A restored draft can hold the preview without its workbook.
    return workbook || chartRows.length > 0 ? "chartPreview" : "chartUpload";
  }
  if (RecordGroupStepIds.some((id) => id === currentStepId)) return "records";
  if (currentStepId === "ITEM_CATEGORIES") return "itemCategories";
  if (currentStepId === "defaultAccounts" || currentStepId === "bankAccounts" || currentStepId === "parties") return currentStepId;
  return "review";
}

const intro = ["[data-spotlight-id='accounting-setup-step-intro']"];
const actions = ["[data-spotlight-id='accounting-setup-step-actions']"];
const table = ["[data-spotlight-id='accounting-setup-step-table']"];
const footer = ["[data-spotlight-id='accounting-setup-step-footer']"];
const lists = ["[data-spotlight-id='accounting-setup-maintenance-lists']"];

/** On every notice that says something went wrong; the tour opens on it. */
export const AccountingSetupProblemSelector = "[data-spotlight-id='accounting-setup-step-problem']";
export const AccountingSetupTroubleStepKey = "trouble";

/** What to do when the screen's work cannot go on. Points at the part of the screen its text is about. */
const trouble = (selectors: readonly string[], description: string): SpotlightTourStep => ({
  key: AccountingSetupTroubleStepKey,
  title: "If something goes wrong",
  description,
  selectors,
});

/** The tours for the chosen chart: ownChart is false for the standard chart and before a chart is chosen. */
export const accountingSetupSpotlightTours = (ownChart: boolean): Record<AccountingSetupTourId, SpotlightTourStep[]> => ({
  start: [
    {
      key: "header",
      title: "Set up your accounting first",
      description: "Books needs a Chart of Accounts before you record transactions. Four short steps: choose a chart, check the default accounts, review the maintenance lists, then finish. The Sparkles button at the top replays the guide of any screen; when a problem shows, it starts with how to fix it.",
      selectors: ["[data-spotlight-id='accounting-setup-header']"],
    },
    {
      key: "standard",
      title: "Use the standard chart",
      description:
        "Start from a ready-made chart of accounts with its default and tax accounts filled in. You go straight to Default Accounts to check them, and can edit everything later.",
      selectors: ["[data-spotlight-id='accounting-setup-standard']"],
    },
    {
      key: "own",
      title: "Or bring your own chart",
      description:
        "Upload your existing chart from any Excel file, even an export from your old system. Your account codes are kept. You upload and preview the chart first. AI maps the columns, then suggests which accounts the modules should use and which records to create. Not sure? You can use Start over to choose again before you finish.",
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
      description: "Every sheet is read. Only column names and a few sample rows are sent to AI. When your file is read, a second guide shows how to check the chart and fix its problems.",
      selectors: actions,
    },
    trouble(
      actions,
      "File not read? Check that it is an .xlsx or .xlsm file, then upload it again. You can also use Download the template below, copy your accounts into it and upload that.",
    ),
    {
      key: "footer",
      title: "Save the chart",
      description: "Nothing is saved until you choose Save chart. Back returns to the choice of chart.",
      selectors: footer,
    },
  ],
  // In the order the work is done: Keep my own codes keeps table edits, but a rebuilt preview replaces them. Cards of notices that are not shown are left out.
  chartPreview: [
    {
      key: "intro",
      title: "Your file is read. Now check it",
      description: "Nothing is saved yet. Work from top to bottom: account codes, columns, then the rows. This guide shows only what your file needs.",
      selectors: intro,
    },
    {
      key: "codeFormat",
      title: "Account codes do not fit",
      description:
        "Do this first. Keep my own codes accepts the codes in your file and clears all these code errors in one click. Choose Change the format only if your company wants another code layout.",
      selectors: ["[data-spotlight-id='accounting-setup-code-format']"],
    },
    {
      key: "mapping",
      title: "Check the sheets and columns",
      description:
        "Your chart's sheet must be set to Chart of Accounts. If a column is wrong or no accounts appear, change it here and choose Update preview. Do this before you edit rows: updating replaces your edits in the table.",
      selectors: ["[data-spotlight-id='accounting-setup-workbook-mapping']"],
    },
    {
      key: "columnSuggestion",
      title: "A better column was found",
      description: "Read the message. Use column applies it and rebuilds the preview, which replaces your edits in the table.",
      selectors: ["[data-spotlight-id='accounting-setup-column-suggestion']"],
    },
    {
      key: "groups",
      title: "Groups were added for you",
      description: "Posting accounts cannot sit directly under a Major account, so these groups were added. Keep them, or change their title and code here before you edit rows.",
      selectors: ["[data-spotlight-id='accounting-setup-added-groups']"],
    },
    {
      key: "suggestedFixes",
      title: "Use the suggested fixes",
      description: "Apply all accepts every suggested fix at once. To decide one by one, use Apply or Dismiss in the row. Nothing changes until you apply.",
      selectors: ["[data-spotlight-id='accounting-setup-suggested-fixes']"],
    },
    {
      key: "toolbar",
      title: "Find what is left to fix",
      description: "Tick Rows to fix only: the number shows how many rows still have a problem. Issues only also lists rows that have just a suggestion.",
      selectors: ["[data-spotlight-id='accounting-setup-preview-toolbar']"],
    },
    {
      key: "table",
      title: "Fix the red rows",
      description:
        "Problem and fix says what is wrong. Change the code, parent, level or type in the row itself. A fixed row shows Edited; checked on save. Use the bin to remove an account you do not need.",
      selectors: table,
    },
    {
      key: "footer",
      title: "Save the chart",
      description: "Save chart checks every row again. If any row still has a problem, nothing is saved and the row turns red with the reason: fix it and save again. Save draft lets you finish later.",
      selectors: footer,
    },
  ],
  chart: [
    {
      key: "intro",
      title: ownChart ? "Check your own chart" : "Check the standard chart",
      description: ownChart
        ? "Your uploaded chart is saved with your account codes. You can change it here or later in Chart of Accounts. To upload another chart, use Start over."
        : "This ready-made chart is already saved. You can change it here or later in Chart of Accounts. To use your own chart instead, use Start over.",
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
    trouble(
      actions,
      "Tick Issues only to see the accounts to fix; each red row says how. An account that cannot be deleted is in use: deactivate it, or choose another one in Default Accounts first. If a list does not load, choose Try again.",
    ),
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
      title: ownChart ? "Choose your Default Accounts" : "Check your Default Accounts",
      description: `Each module posts to these accounts: cash, discounts, item categories, parties and taxes. ${
        ownChart ? "Suggestions from your chart fill the empty fields." : "The standard chart already filled them in."
      } This step cannot be skipped. Maintenance opens when every account marked * is saved.`,
      selectors: intro,
    },
    {
      key: "form",
      title: "Check each section",
      description: ownChart
        ? "Pick a section on the left and check every suggestion before you save. A suggestion that would replace an account you chose waits for you to apply it."
        : "Pick a section on the left. Keep the accounts the standard chart uses, or change any you need.",
      selectors: table,
    },
    trouble(
      table,
      `Cannot continue? Open each section with a warning icon and fill the fields marked *. No account fits? Use Add Account Title in the field to create one.${
        ownChart ? " If AI does not answer, choose Try again or pick the accounts yourself." : ""
      }`,
    ),
    {
      key: "footer",
      title: "Save and continue",
      description: "Saving stores the Default Accounts now and opens Maintenance. On every step, Save draft keeps your progress. Start over deletes the saved chart so you can choose again.",
      selectors: footer,
    },
  ],
  records: [
    {
      key: "intro",
      title: "Pick the records to create",
      description: ownChart
        ? "Rows are suggested from your own accounts, so a list can be empty. Check each row. Nothing is saved until Finish, and the same grid is used for each type."
        : "These lists start with default rows for the standard chart. Untick what you do not need. Nothing is saved until Finish, and the same grid is used for each type.",
      selectors: intro,
    },
    {
      key: "lists",
      title: "Nine optional lists",
      description: "Open any list here, in any order: transaction types, bank accounts, parties, item categories and discounts. A warning icon marks a list that needs attention.",
      selectors: lists,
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
      description: `Tick the rows to create and complete their accounts. A row that needs attention shows what is missing.${
        ownChart ? " Discounts start unticked at 0: set the rate of the ones you give." : ""
      }`,
      selectors: table,
    },
    trouble(
      actions,
      `Filter by Needs attention to find incomplete rows. Complete each one, or untick it. No permission? Ask your administrator, and continue with the other lists.${
        ownChart ? " If AI does not answer, choose Try again, or add rows yourself." : ""
      }`,
    ),
    {
      key: "footer",
      title: "Continue or skip",
      description: "Pick another list on the left, or continue to Review and Finish. Skip, add none creates no rows of this type.",
      selectors: footer,
    },
  ],
  bankAccounts: [
    {
      key: "intro",
      title: "Add your bank accounts",
      description: "Accounts of your Cash in Bank Group are listed first. Only complete rows are saved. This is optional: you can add banks later.",
      selectors: intro,
    },
    {
      key: "toolbar",
      title: "Add rows",
      description: ownChart
        ? "Add a row by hand or import another file. If your workbook has a bank sheet, you can add its rows too."
        : "Add a row by hand, or import a file.",
      selectors: actions,
    },
    {
      key: "table",
      title: "Complete each row",
      description: "Enter each account number. A row without one is not saved. Point at an icon in a row to see what it needs.",
      selectors: table,
    },
    trouble(
      table,
      "Cannot complete a row? Untick or remove it, and add the bank later in Bank Accounts. No accounts are listed? Set the Cash in Bank Group in Default Accounts, or add rows by hand.",
    ),
    {
      key: "footer",
      title: "Save, then continue",
      description: "Review and save stores the complete rows. Continue opens Review and Finish.",
      selectors: footer,
    },
  ],
  parties: [
    {
      key: "intro",
      title: "Import your parties",
      description: "Suppliers, customers, employees and members. Their receivable and payable accounts come from your Default Accounts. This is optional.",
      selectors: intro,
    },
    {
      key: "sources",
      title: "Choose where they come from",
      description: ownChart
        ? "Review the parties found in your workbook, or open the party import to use the Parties template or paste rows."
        : "Open the party import to use the Parties template or paste rows from a spreadsheet.",
      selectors: actions,
    },
    trouble(
      actions,
      `Fix the rows the import preview marks, then import again. You can also continue and add the rest later in Parties.${
        ownChart ? " A placeholder or incomplete TIN can be cleared here before you import." : ""
      }`,
    ),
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
      description: `${
        ownChart ? "Categories are suggested from your account titles, so the list can be empty." : "Start from the default categories."
      } Each one links to its inventory, sales, cost of sales and expense accounts. Nothing is saved until Finish.`,
      selectors: intro,
    },
    {
      key: "toolbar",
      title: ownChart ? "Select, add or upload" : "Select or add",
      description: `Search, select or clear categories, and add your own${
        ownChart ? " by hand or from your list" : ""
      }. Finish creates the new accounts of every ticked category.`,
      selectors: actions,
    },
    {
      key: "tree",
      title: "Review the tree",
      description: "Expand a category to see its subcategories and accounts. Tick the top-level categories to create.",
      selectors: table,
    },
    trouble(
      actions,
      `A category in red needs a fix: correct it, or untick its top-level category. If the accounts cannot be checked, choose Try again.${
        ownChart ? " If AI does not answer, choose Try again, add categories by hand or upload your list." : ""
      }`,
    ),
    {
      key: "footer",
      title: "Continue",
      description: "Continue keeps your choice. Skip, add none creates no categories.",
      selectors: footer,
    },
  ],
  review: [
    {
      key: "intro",
      title: "Review and finish",
      description: "The chart, Default Accounts, bank accounts and parties are already saved. Finish creates the transaction types, item categories and discounts listed here.",
      selectors: intro,
    },
    {
      key: "summary",
      title: "Check the summary",
      description: "Each line shows what is saved or will be added. Everything is optional to change: use Review to open an area.",
      selectors: table,
    },
    trouble(
      table,
      "The boxes above the summary list what stops Finish. Fix opens the row's screen. If some rows fail, the saved ones stay saved: fix or skip the failed rows, then finish again. If a list does not load, choose Try again.",
    ),
    {
      key: "footer",
      title: "Finish setup",
      description: `${
        ownChart ? "Finish opens when the AI suggestions are done. " : ""
      }When every row is saved, setup closes and Books opens.`,
      selectors: footer,
    },
  ],
});
