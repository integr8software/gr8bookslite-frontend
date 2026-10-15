import type { useBeginningBalanceUploaderActionPage } from "@/app/src/products/accounting/hooks/others/beginning-balance-uploader/useBeginningBalanceUploaderActionPage";
import { BeginningBalanceUploaderDetailEntryTable } from "@/app/src/products/accounting/ui/others/beginning-balance-uploader/entries/BeginningBalanceUploaderDetailEntryTable";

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
