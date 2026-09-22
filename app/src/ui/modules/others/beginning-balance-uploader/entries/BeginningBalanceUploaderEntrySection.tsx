import type { useBeginningBalanceUploaderActionPage } from "@/app/src/hooks/modules/others/beginning-balance-uploader/useBeginningBalanceUploaderActionPage";
import { BeginningBalanceUploaderDetailEntryTable } from "@/app/src/ui/modules/others/beginning-balance-uploader/entries/BeginningBalanceUploaderDetailEntryTable";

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
