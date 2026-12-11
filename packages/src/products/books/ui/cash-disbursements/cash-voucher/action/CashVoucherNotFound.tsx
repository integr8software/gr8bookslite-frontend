import { SearchX } from "lucide-react";
import {
  CashVoucherLink,
  CashVoucherNotFoundCopy,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";

export function CashVoucherNotFound() {
  return (
    <ModuleNotFound
      align="center"
      actionHref={CashVoucherLink}
      actionLabel={CashVoucherNotFoundCopy.actionLabel}
      className="rounded-[28px] p-8 shadow-[0_24px_60px_rgba(33,39,56,0.08)]"
      description={CashVoucherNotFoundCopy.description}
      icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
      iconClassName="h-16 w-16 rounded-full bg-coralpink/12 text-coralpink"
      title={CashVoucherNotFoundCopy.title}
      titleClassName="mt-5 text-3xl font-semibold text-darknavy"
      descriptionClassName="mt-3 text-sm leading-6 text-darknavy/60"
    />
  );
}


