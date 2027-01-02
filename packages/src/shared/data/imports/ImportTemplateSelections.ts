import type { Workbook, Worksheet } from "exceljs";

export type ImportTemplateSelections = Record<string, readonly string[]>;

/** Keep reference values on a separate sheet so they cannot become imported rows. */
export function addImportTemplateSelections(workbook: Workbook, worksheet: Worksheet, headers: readonly string[], selections: ImportTemplateSelections) {
  const entries = Object.entries(selections)
    .filter(([field]) => headers.includes(field))
    .map(([field, values]) => [field, [...new Set(values.map((value) => value.trim()).filter(Boolean))]] as const)
    .filter(([, values]) => values.length > 0);
  if (!entries.length) return;

  const options = workbook.addWorksheet("Selections");
  options.views = [{ state: "frozen", ySplit: 1 }];
  options.addRow(entries.map(([field]) => field));
  options.getRow(1).font = { bold: true };
  entries.forEach(([field, values], index) => {
    const column = index + 1;
    options.getColumn(column).width = Math.min(60, Math.max(22, field.length + 4, ...values.slice(0, 100).map((value) => value.length + 2)));
    options.getColumn(column).numFmt = "@";
    values.forEach((value, row) => { options.getCell(row + 2, column).value = value; });
    const letter = options.getColumn(column).letter;
    const rangeName = `ImportSelection${column}`;
    workbook.definedNames.add(`'Selections'!$${letter}$2:$${letter}$${values.length + 1}`, rangeName);
    const targetColumn = headers.indexOf(field) + 1;
    worksheet.getColumn(targetColumn).numFmt = "@";
    for (let row = 2; row <= 251; row++) {
      worksheet.getCell(row, targetColumn).dataValidation = {
        type: "list", allowBlank: true, formulae: [rangeName], showErrorMessage: false,
      };
    }
  });
}

export function accountTemplateSelections(accounts: readonly { accountCode: string; accountTitle: string }[]): ImportTemplateSelections {
  return { "Account Code": accounts.map((account) => account.accountCode), "Account Title": accounts.map((account) => account.accountTitle) };
}
