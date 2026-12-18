import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import {
  createImportHeaderSource,
  type ImportHeaderAliases,
  type ImportHeaderSource,
} from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";

export {
  createImportHeaderSource,
  mapImportSourceToCsv,
  setImportSourceHeader,
  suggestImportHeaderMapping,
} from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";
export type { ImportHeaderSource } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";

export async function readImportHeaderFile(
  file: File,
  fields: readonly string[],
  aliases: ImportHeaderAliases = {},
): Promise<ImportHeaderSource> {
  if (file.size > AppMaxFileUploadSizeBytes) throw new Error(`Upload a file smaller than ${AppMaxFileUploadSizeLabel}.`);
  if (/\.xlsx$/i.test(file.name)) {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("The workbook has no worksheets.");
    const rows: string[][] = [];
    sheet.eachRow((row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, index) => {
        cells[index - 1] = cell.text;
      });
      rows.push(cells);
    });
    return createImportHeaderSource(file.name, rows, fields, aliases);
  }
  if (!/\.(csv|tsv|txt)$/i.test(file.name)) throw new Error("Upload an .xlsx, .csv, .tsv, or .txt file.");
  return createImportHeaderSource(file.name, parseClipboardRows((await file.text()).replace(/^\uFEFF/, "")), fields, aliases);
}
