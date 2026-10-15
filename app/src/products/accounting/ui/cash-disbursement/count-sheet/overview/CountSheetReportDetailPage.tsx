"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Pencil, Printer } from "lucide-react";
import { CountSheetListLink } from "@/app/src/products/accounting/constants/cash-disbursement/count-sheet/CountSheetConstants";
import { fetchCountSheetById } from "@/app/src/products/accounting/services/cash-disbursement/count-sheet/CountSheetApi";
import type { CountSheetRecord } from "@/app/src/products/accounting/types/cash-disbursement/count-sheet/CountSheetTypes";
import { moduleHeaderActionClassNames, ModuleHeader } from "@/app/src/shared/ui/modules/screen-elements/ModuleHeader";
import { CountSheetPrintView } from "../components/CountSheetPrintView";

export function CountSheetReportDetailPage() {
  const { recordId } = useParams<{ recordId: string }>();
  const [record, setRecord] = useState<CountSheetRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchCountSheetById(recordId)
      .then((result) => { if (!cancelled) setRecord(result); })
      .catch((cause) => { if (!cancelled) setError(cause instanceof Error ? cause.message : "Could not load this report."); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [recordId]);

  return (
    <section className="grid gap-5">
      <ModuleHeader titleAs="h1" title={record?.sheetNo ?? "Count Sheet"} description="Read-only count sheet report" actions={<>
        <Link href={CountSheetListLink} className={moduleHeaderActionClassNames.secondary}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to reports</Link>
        {record ? <Link href={`${CountSheetListLink}/edit/${record.id}`} className={moduleHeaderActionClassNames.secondary}><Pencil className="h-4 w-4" aria-hidden="true" /> Edit</Link> : null}
        {record ? <button type="button" onClick={() => window.print()} className={moduleHeaderActionClassNames.primary}><Printer className="h-4 w-4" aria-hidden="true" /> Print</button> : null}
      </>} />
      {isLoading ? <p className="rounded-lg bg-white p-6 text-sm text-darknavy/60">Loading report...</p> : null}
      {error ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">{error}</p> : null}
      {record ? <div className="overflow-auto rounded-lg border border-darknavy/10 bg-white p-5 print:border-0 print:p-0"><CountSheetPrintView data={record} /></div> : null}
    </section>
  );
}
