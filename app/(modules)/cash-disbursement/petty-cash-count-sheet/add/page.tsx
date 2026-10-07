import { redirect } from "next/navigation";
import { PettyCashCountSheetListLink } from "@/app/src/constants/modules/cash-disbursement/petty-cash-count-sheet/PettyCashCountSheetConstants";

export default function Page() {
  redirect(PettyCashCountSheetListLink);
}
