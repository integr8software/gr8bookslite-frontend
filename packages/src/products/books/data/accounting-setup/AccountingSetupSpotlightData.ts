import type { SpotlightTourStep } from "@gr8books/frontend/shared/types/tour/SpotlightTourTypes";
import { AccountingSetupHref } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupStatus";

export const AccountingSetupSpotlightStorageKey = `gr8booksneo.spotlightTutorial.${AccountingSetupHref}`;

export const AccountingSetupSpotlightSteps: SpotlightTourStep[] = [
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
];
