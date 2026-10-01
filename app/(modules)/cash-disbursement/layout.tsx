import type { ReactNode } from "react";

export default function CashDisbursementLayout({ children }: { children: ReactNode }) {
  return <div className="cash-disbursement-presentation contents">{children}</div>;
}
