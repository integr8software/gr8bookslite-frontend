import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function JournalVoucherNotFound() {
  return (
    <section className="grid min-h-[22rem] place-items-center rounded-md border border-darknavy/10 bg-white p-8 text-center shadow-sm shadow-darknavy/5">
      <div className="max-w-md">
        <FileQuestion
          className="mx-auto h-12 w-12 text-skyblue"
          aria-hidden="true"
        />
        <h1 className="mt-4 text-2xl font-semibold text-darknavy">
          Journal voucher not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-darknavy/65">
          The selected journal voucher may have been deleted or is no longer
          available.
        </p>
        <Link
          href={JournalVoucherHref}
          className={`${moduleHeaderActionClassNames.primary} mt-5`}
        >
          Back to Journal Voucher
        </Link>
      </div>
    </section>
  );
}
