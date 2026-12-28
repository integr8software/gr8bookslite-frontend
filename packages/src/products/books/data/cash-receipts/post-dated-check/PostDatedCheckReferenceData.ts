import { PostDatedCheckHref } from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import { getPostDatedCheckSourceId } from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckData";
import type {
  PostDatedCheckFormValues,
  PostDatedCheckRecord,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

/** A release lists the lodgments its checks came from. A lodgment lists the posted releases that handed its checks back. */
export function createPostDatedCheckReferenceRows(
  { type, details }: Pick<PostDatedCheckFormValues, "type" | "details">,
  registries: PostDatedCheckRecord[],
): ModuleReferenceRow[] {
  const isRelease = type === "Release";
  const checkIds = new Set(details.map((detail) => (isRelease ? getPostDatedCheckSourceId(detail) : detail.id)));

  return registries
    .filter((registry) =>
      isRelease
        ? registry.type === "Lodgment" && registry.details.some((detail) => checkIds.has(detail.id))
        : registry.type === "Release" &&
          registry.status === "Posted" &&
          registry.details.some((detail) => detail.sourceDetailId && checkIds.has(detail.sourceDetailId)),
    )
    .map((registry) => ({
      moduleRefNo: registry.registryNo,
      sourceModule: `Post Dated Check (${registry.type})`,
      referenceDate: formatTransactionDisplayDate(registry.registryDate),
      href: `${PostDatedCheckHref}/view/${registry.id}`,
    }));
}
