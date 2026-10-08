"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Pencil, Printer } from "lucide-react";
import { PettyCashCountSheetListLink } from "@/app/src/constants/modules/cash-disbursement/count-sheet/PettyCashCountSheetConstants";
import { fetchPettyCashCountSheetById } from "@/app/src/services/modules/cash-disbursement/count-sheet/PettyCashCountSheetApi";
import type { PettyCashCountSheetRecord } from "@/app/src/types/modules/cash-disbursement/count-sheet/PettyCashCountSheetTypes";
import { moduleHeaderActionClassNames, ModuleHeader } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { PettyCashCountSheetPrintView } from "../components/PettyCashCountSheetPrintView";

export function PettyCashCountSheetReportDetailPage() {
  const { recordId } = useParams<{ recordId: string }>();
  const [record, setRecord] = useState<PettyCashCountSheetRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchPettyCashCountSheetById(recordId)
      .then((result) => { if (!cancelled) setRecord(result); })
      .catch((cause) => { if (!cancelled) setError(cause instanceof Error ? cause.message : "Could not load this report."); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [recordId]);

  return (
    <section className="grid gap-5">
      <ModuleHeader titleAs="h1" title={record?.sheetNo ?? "Count Sheet"} description="Read-only count sheet report" actions={<>
        <Link href={PettyCashCountSheetListLink} className={moduleHeaderActionClassNames.secondary}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to reports</Link>
        {record ? <Link href={`${PettyCashCountSheetListLink}/edit/${record.id}`} className={moduleHeaderActionClassNames.secondary}><Pencil className="h-4 w-4" aria-hidden="true" /> Edit</Link> : null}
        {record ? <button type="button" onClick={() => window.print()} className={moduleHeaderActionClassNames.primary}><Printer className="h-4 w-4" aria-hidden="true" /> Print</button> : null}
      </>} />
      {isLoading ? <p className="rounded-lg bg-white p-6 text-sm text-darknavy/60">Loading report...</p> : null}
      {error ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">{error}</p> : null}
      {record ? <div className="overflow-auto rounded-lg border border-darknavy/10 bg-white p-5 print:border-0 print:p-0"><PettyCashCountSheetPrintView data={record} /></div> : null}
    </section>
  );
}
