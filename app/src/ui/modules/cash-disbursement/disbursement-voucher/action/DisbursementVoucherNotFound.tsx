import { SearchX } from "lucide-react";
import {
  DisbursementVoucherLink,
  DisbursementVoucherNotFoundCopy,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import Link from "next/link";
import { ModuleUi2Card } from "@/app/src/ui/shared/module/module-ui-2/ModuleUi2";

export function DisbursementVoucherNotFound() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <ModuleUi2Card title="Disbursement Voucher">
        <div className="grid justify-items-center gap-3 py-8 text-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-[#fff0f1] text-[#a32432]">
            <SearchX className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-[#152b49]">{DisbursementVoucherNotFoundCopy.title}</h1>
          <p className="max-w-lg text-sm leading-6 text-[#526174]">{DisbursementVoucherNotFoundCopy.description}</p>
          <Link
            href={DisbursementVoucherLink}
            className="inline-flex h-9 items-center border border-[#173e75] bg-white px-3 text-sm font-semibold text-[#173e75] hover:bg-[#edf3fb]"
          >
            {DisbursementVoucherNotFoundCopy.actionLabel}
          </Link>
        </div>
      </ModuleUi2Card>
    </div>
  );
}
