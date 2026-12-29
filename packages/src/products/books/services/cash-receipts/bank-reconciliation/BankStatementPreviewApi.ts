import { parseBankReconciliationImportRows } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankReconciliationImportData";
import { detectBankStatementImport, type BankStatementImportSource } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankStatementPreviewData";
import { extractBankStatementRows } from "@gr8books/frontend/products/books/services/cash-receipts/bank-reconciliation/BankStatementOcrApi";

export async function readBankStatementPreview(file: File): Promise<BankStatementImportSource> {
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose a statement file smaller than 5 MB.");
  let rows: string[][];
  if (/\.xlsx$/i.test(file.name)) {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("The workbook has no worksheet.");
    rows = [];
    sheet.eachRow((row) => {
      const cells = Array.from({ length: sheet.columnCount }, (_, index) => {
        const cell = row.getCell(index + 1);
        return cell.value instanceof Date ? cell.value.toISOString().slice(0, 10) : cell.text.trim();
      });
      if (cells.some(Boolean)) rows.push(cells);
    });
  } else if (/\.csv$/i.test(file.name)) {
    rows = parseBankReconciliationImportRows(await file.text());
  } else if (/\.pdf$|\.(jpe?g|png)$/i.test(file.name)) {
    rows = await extractBankStatementRows(file);
  } else {
    throw new Error("Upload a standard CSV or XLSX statement.");
  }
  return detectBankStatementImport(rows);
}
