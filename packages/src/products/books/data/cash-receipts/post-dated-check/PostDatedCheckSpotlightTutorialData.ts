import { PostDatedCheckHref } from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import type { SpotlightTourStep } from "@gr8books/frontend/shared/types/tour/SpotlightTourTypes";

export const PostDatedCheckSpotlightTutorialOpenEvent = "gr8booksneo:post-dated-check-spotlight-open";
export const PostDatedCheckSpotlightTutorialFormPrefixes = [`${PostDatedCheckHref}/add`, `${PostDatedCheckHref}/edit/`] as const;

export type PostDatedCheckTourId = "registry" | "monitoring" | "form";

export const createPostDatedCheckSpotlightTutorialStorageKey = (tourId: PostDatedCheckTourId) =>
  `gr8booksneo.spotlightTutorial.${PostDatedCheckHref}:${tourId}`;

const tabsSelectors = ["[data-spotlight-id='post-dated-check-tabs']"];
const cardsSelectors = ["[data-spotlight-id='post-dated-check-cards']"];
const filtersSelectors = ["[data-spotlight-id='maintenance-table-filters']"];
const tableOptionsStep: SpotlightTourStep = {
  key: "table-options",
  title: "Columns and refresh",
  description: "Choose which columns to show. The refresh button clears the search and filters, then reloads this tab.",
  selectors: ["[data-spotlight-id='maintenance-table-options']"],
};

export const PostDatedCheckSpotlightTours: Record<PostDatedCheckTourId, readonly SpotlightTourStep[]> = {
  registry: [
    {
      key: "header",
      title: "Post Dated Check",
      description:
        "Record the customer checks your branch is holding, and the checks you hand back. This tracks custody only and creates no journal entry.",
      selectors: ["main h1"],
    },
    {
      key: "create",
      title: "Start a new registry",
      description: "Use a Lodgment when you receive checks from a customer, and a Release when you return them.",
      selectors: ["[data-spotlight-id='maintenance-create-record']"],
    },
    {
      key: "tabs",
      title: "Two views",
      description: "Registry lists the documents. Check Monitoring lists each check from posted lodgments and shows when it matures.",
      selectors: tabsSelectors,
    },
    {
      key: "cards",
      title: "Registries by status",
      description: "Select a card to show only the registries with that status.",
      selectors: cardsSelectors,
    },
    {
      key: "filters",
      title: "Find a registry",
      description: "Search by registry number, party, bank, check number, or reference, or filter by date, amount, type, and status.",
      selectors: filtersSelectors,
    },
    tableOptionsStep,
    {
      key: "table",
      title: "Open or continue a registry",
      description: "View any registry. Only a draft can be edited, submitted, or cancelled. A posted registry can no longer be changed.",
      selectors: ["main table"],
    },
  ],
  monitoring: [
    {
      key: "tabs",
      title: "Check Monitoring",
      description: "Each row is one check from a posted lodgment. Checks on drafts or waiting for approval are not listed yet.",
      selectors: tabsSelectors,
    },
    {
      key: "cards",
      title: "Checks by maturity",
      description:
        "On Hand covers Not Yet Due (8 or more days away), Due Soon (1 to 7 days), and Matured (today or earlier). Select a card to filter the table.",
      selectors: cardsSelectors,
    },
    {
      key: "filters",
      title: "Find a check",
      description: "Search by lodgment number, party, bank, check number, or reference, or filter by check date and status.",
      selectors: filtersSelectors,
    },
    tableOptionsStep,
    {
      key: "table",
      title: "Follow a check",
      description: "Days to Maturity shows how soon a check is due. Select its lodgment number to open the registry it came from.",
      selectors: ["main table"],
    },
  ],
  form: [
    {
      key: "customer",
      title: "Choose the customer",
      description: "Select the party that owns the checks. Every check in one registry belongs to the same party.",
      selectors: ["[data-spotlight-id='post-dated-check-customer']"],
    },
    {
      key: "registry",
      title: "Set the date and type",
      description: "Lodgment records checks you receive. Release hands back checks from the customer's posted lodgments.",
      selectors: ["[data-spotlight-id='post-dated-check-registry']"],
    },
    {
      key: "references",
      title: "Reference Information",
      description: "A release lists the lodgments its checks came from. A posted lodgment lists the releases that returned its checks.",
      selectors: ["[data-spotlight-id='post-dated-check-references']"],
    },
    {
      key: "checks",
      title: "Add the checks",
      description: "For a lodgment, enter one row per check. For a release, select the checks to return. Their details cannot be changed.",
      selectors: ["[data-spotlight-id='post-dated-check-checks']"],
    },
    {
      key: "support",
      title: "Attachments, approval, and audit",
      description:
        "Attach check images here. On a lodgment, a scanned check can fill in its own row. Approval and audit history appear after saving.",
      selectors: ["[data-spotlight-id='post-dated-check-support']"],
    },
    {
      key: "save",
      title: "Save your work",
      description:
        "Saving as a draft lets you finish later. Save or Update also submits the registry, which posts it or sends it for approval.",
      selectors: ["[data-spotlight-id='post-dated-check-save']"],
    },
  ],
};
