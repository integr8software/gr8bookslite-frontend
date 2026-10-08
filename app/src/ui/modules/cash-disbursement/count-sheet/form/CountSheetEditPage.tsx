"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fetchPettyCashCountSheetById } from "@/app/src/services/modules/cash-disbursement/count-sheet/PettyCashCountSheetApi";
import type { PettyCashCountSheetRecord } from "@/app/src/types/modules/cash-disbursement/count-sheet/PettyCashCountSheetTypes";
import { PettyCashCountSheetForm } from "./PettyCashCountSheetForm";

export function CountSheetEditPage() {
  const { recordId } = useParams<{ recordId: string }>();
  const [record, setRecord] = useState<PettyCashCountSheetRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPettyCashCountSheetById(recordId)
      .then((value) => { if (!cancelled) setRecord(value); })
      .catch((cause) => { if (!cancelled) setError(cause instanceof Error ? cause.message : "Could not load the count sheet."); });
    return () => { cancelled = true; };
  }, [recordId]);

  if (error) return <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">{error}</p>;
  if (!record) return <p className="p-6 text-sm text-darknavy/60">Loading count sheet...</p>;
  return <PettyCashCountSheetForm key={record.id} initialValues={{ ...record, pettyCashFundId: record.pettyCashFundId ?? undefined }} isEdit />;
}
