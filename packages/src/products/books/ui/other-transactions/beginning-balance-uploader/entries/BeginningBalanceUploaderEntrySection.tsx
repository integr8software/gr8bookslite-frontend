import type { useBeginningBalanceUploaderActionPage } from "@gr8books/frontend/products/books/hooks/other-transactions/beginning-balance-uploader/useBeginningBalanceUploaderActionPage";
import { BeginningBalanceUploaderDetailEntryTable } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/entries/BeginningBalanceUploaderDetailEntryTable";

export function BeginningBalanceUploaderEntrySection({
  onOpenPartyDrawer,
  page,
}: {
  onOpenPartyDrawer: (rowId: string) => void;
  page: ReturnType<typeof useBeginningBalanceUploaderActionPage>;
}) {
  return (
    <BeginningBalanceUploaderDetailEntryTable
      onOpenPartyDrawer={onOpenPartyDrawer}
      page={page}
    />
  );
}
