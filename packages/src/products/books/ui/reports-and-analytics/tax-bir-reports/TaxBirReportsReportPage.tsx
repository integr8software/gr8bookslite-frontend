import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

const reports = [
  "Summary List of Sales",
  "Summary List of Purchases",
  "Withholding Tax Reports",
  "Monthly Alphalist",
  "Quarterly Alphalist",
  "Annual Alphalist",
];

export function TaxBirReportsReportPage() {
  return <ReportGenerator section="Tax & BIR Reports" reports={reports} />;
}
