import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
export const PostDatedCheckHref = getModuleRoute("PDCW");
export const PostDatedCheckApiPath = "/accounting/cash-receipts/post-dated-check";
export const PostDatedCheckStorageKey = "gr8booksneo:cash-receipts:post-dated-check:records";
export const PostDatedCheckStatuses = ["Draft", "For Approval", "Posted", "Disapproved", "Cancelled"] as const;
export const PostDatedCheckTypeOptions = [
  { label: "Lodgment", name: "Lodgment", value: "Lodgment" },
  { label: "Release", name: "Release", value: "Release" },
] as const;
export const PostDatedCheckCopyFromSources = ["Sales Invoice", "Billing Invoice", "Service Invoice"] as const;
