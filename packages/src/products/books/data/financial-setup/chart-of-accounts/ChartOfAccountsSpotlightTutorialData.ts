import { ChartOfAccountsHref } from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import type { SpotlightTourStep } from "@gr8books/frontend/shared/types/tour/SpotlightTourTypes";
import { createMaintenanceAddDrawerSpotlightTutorialSteps } from "@gr8books/frontend/shared/data/tour/SpotlightTutorialData";

export const ChartOfAccountsSpotlightTutorialStorageVersion = "v1";
export const ChartOfAccountsSpotlightTutorialOpenEvent = "gr8booksneo:chart-of-accounts-spotlight-open";
export const ChartOfAccountsSpotlightTutorialStorageKey = `gr8booksneo.spotlightTutorial.${ChartOfAccountsSpotlightTutorialStorageVersion}.${ChartOfAccountsHref}`;

export const ChartOfAccountsSpotlightTutorialSteps = [
  {
    key: "header",
    title: "Start with the module overview",
    description: "This header gives your team the purpose of the module and keeps the main account actions within reach.",
    selectors: ["[data-spotlight-id='chart-of-accounts-header']"],
  },
  {
    key: "add-account",
    title: "Add new accounts from here",
    description: "Use this action to create a new chart account, map it to the right statement group, and keep the account tree organized.",
    selectors: ["[data-spotlight-id='chart-of-accounts-add-account']"],
  },
  {
    key: "tabs",
    title: "Switch account views quickly",
    description:
      "These tabs help you jump between all accounts, statement-group slices, and inactive records without rebuilding filters each time.",
    selectors: ["[data-spotlight-id='chart-of-accounts-tabs']"],
  },
  {
    key: "filters",
    title: "Narrow the list with filters",
    description: "Search and filter by account type, statement group, or status to find the exact accounts you need to review.",
    selectors: ["[data-spotlight-id='chart-of-accounts-filters']"],
  },
  {
    key: "table",
    title: "Review and manage the account tree",
    description: "This table is where you sort, expand, edit, and review account relationships across the chart of accounts.",
    selectors: ["[data-spotlight-id='chart-of-accounts-table']"],
  },
  ...createMaintenanceAddDrawerSpotlightTutorialSteps("chart of accounts"),
] satisfies readonly SpotlightTourStep[];
