import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import type { LeadFormValues, LeadSource, LeadStatus } from "../../types/leads/LeadTypes";

export const LeadImportTemplateHeaders = [
  "Company Name *",
  "Contact Person *",
  "Designation / Position",
  "Email Address",
  "Contact Number",
  "Estimated Deal Value (PHP)",
  "Status",
  "Lead Source",
  "Assigned Representative",
  "Address",
  "Notes & Inquiries",
] as const;

export const LeadImportSampleRows = [
  [
    "Kundiman Cafe",
    "John Paul Oyo",
    "Manager",
    "kundimancafe@gmail.com",
    "09123456709",
    "100000",
    "New",
    "Facebook",
    "Jordan Hayag",
    "GMA, Cavite",
    "Inquired regarding CRM software setup",
  ],
  [
    "Prime Solutions Inc.",
    "Ella A. Santos",
    "VP Operations",
    "ella@primesolutions.ph",
    "+63 917 555 4321",
    "450000",
    "Qualified",
    "Referral",
    "John Cruz",
    "Makati City",
    "Requested ERP and Sales Pipeline consultation",
  ],
];

export const ValidLeadStatuses = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Negotiation",
  "Disqualified",
];

export const ValidLeadSources = [
  "Website",
  "Facebook",
  "Referral",
  "LinkedIn",
  "Cold Outreach",
  "Trade Show",
  "Event",
  "Other",
];

export type ParsedLeadRow = {
  rowIndex: number;
  data: LeadFormValues;
  errors: string[];
  isValid: boolean;
};

export async function downloadLeadImportTemplate(): Promise<void> {
  try {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const worksheet = workbook.addWorksheet("Leads");

    // Add Header row
    const headerRow = worksheet.addRow([...LeadImportTemplateHeaders]);
    headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF0A2540" }, // darknavy
    };
    headerRow.height = 24;

    // Set Column Widths
    worksheet.columns = [
      { width: 28 }, // Company Name
      { width: 24 }, // Contact Person
      { width: 22 }, // Designation
      { width: 26 }, // Email
      { width: 18 }, // Contact No
      { width: 24 }, // Estimated Deal Value
      { width: 16 }, // Status
      { width: 18 }, // Lead Source
      { width: 22 }, // Assigned Rep
      { width: 30 }, // Address
      { width: 36 }, // Notes
    ];

    // Add Sample Rows
    for (const sample of LeadImportSampleRows) {
      worksheet.addRow(sample);
    }

    // Add dropdown validation for Status and Source (rows 2 to 500)
    for (let row = 2; row <= 500; row++) {
      worksheet.getCell(`G${row}`).dataValidation = {
        type: "list",
        allowBlank: true,
        formulae: [`"${ValidLeadStatuses.join(",")}"`],
      };
      worksheet.getCell(`H${row}`).dataValidation = {
        type: "list",
        allowBlank: true,
        formulae: [`"${ValidLeadSources.join(",")}"`],
      };
    }

    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "crm-leads-import-template.xlsx",
    );
  } catch {
    // CSV fallback
    const csvContent =
      `${LeadImportTemplateHeaders.join(",")}\n` +
      LeadImportSampleRows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");

    downloadBlob(
      new Blob([csvContent], { type: "text/csv;charset=utf-8" }),
      "crm-leads-import-template.csv",
    );
  }
}

export async function parseLeadImportFile(file: File): Promise<ParsedLeadRow[]> {
  const isCsv = file.name.endsWith(".csv");
  const rawRows: string[][] = [];

  if (isCsv) {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
    for (const line of lines) {
      // Basic CSV splitter handling quotes
      const cells: string[] = [];
      let inQuotes = false;
      let currentCell = "";
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === "," && !inQuotes) {
          cells.push(currentCell.trim());
          currentCell = "";
        } else {
          currentCell += char;
        }
      }
      cells.push(currentCell.trim());
      rawRows.push(cells);
    }
  } else {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const arrayBuffer = await file.arrayBuffer();
    await workbook.xlsx.load(arrayBuffer);
    const worksheet = workbook.worksheets[0];

    if (!worksheet) {
      throw new Error("The uploaded Excel workbook contains no readable sheets.");
    }

    worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      const rowValues: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell) => {
        let val = "";
        if (cell.value !== null && cell.value !== undefined) {
          if (typeof cell.value === "object" && "result" in cell.value) {
            val = String(cell.value.result ?? "");
          } else {
            val = String(cell.value);
          }
        }
        rowValues.push(val.trim());
      });
      rawRows.push(rowValues);
    });
  }

  if (rawRows.length <= 1) {
    return [];
  }

  // Row 0 is assumed to be header; remaining are data
  const dataRows = rawRows.slice(1);
  const parsedRows: ParsedLeadRow[] = [];

  dataRows.forEach((row, idx) => {
    // If the entire row is empty, skip it
    if (row.every((cell) => !cell || cell.trim() === "")) {
      return;
    }

    const companyName = row[0]?.trim() || "";
    const contactPerson = row[1]?.trim() || "";
    const position = row[2]?.trim() || "";
    const email = row[3]?.trim() || "";
    const contactNo = row[4]?.trim() || "";
    const rawAmount = row[5]?.replace(/[^0-9.]/g, "") || "0";
    const rawStatus = row[6]?.trim() || "New";
    const rawSource = row[7]?.trim() || "Website";
    const assignedToName = row[8]?.trim() || "";
    const address = row[9]?.trim() || "";
    const notes = row[10]?.trim() || "";

    const errors: string[] = [];
    if (!companyName) {
      errors.push("Company Name is required.");
    }
    if (!contactPerson) {
      errors.push("Contact Person is required.");
    }

    // Map Status
    let status: LeadStatus = "NEW";
    const normStatus = rawStatus.toLowerCase();
    if (normStatus.includes("contact")) status = "CONTACTED";
    else if (normStatus.includes("qualif")) status = "QUALIFIED";
    else if (normStatus.includes("prop")) status = "PROPOSAL_SENT";
    else if (normStatus.includes("nego")) status = "NEGOTIATION";
    else if (normStatus.includes("disqual")) status = "DISQUALIFIED";

    // Map Source
    let source: LeadSource = "WEBSITE";
    const normSource = rawSource.toLowerCase();
    if (normSource.includes("face")) source = "FACEBOOK";
    else if (normSource.includes("ref")) source = "REFERRAL";
    else if (normSource.includes("link")) source = "LINKEDIN";
    else if (normSource.includes("cold") || normSource.includes("outreach")) source = "COLD_OUTREACH";
    else if (normSource.includes("trade") || normSource.includes("show")) source = "TRADE_SHOW";
    else if (normSource.includes("event")) source = "EVENT";
    else if (normSource.includes("other")) source = "OTHER";

    const estimatedValue = parseFloat(rawAmount) || 0;

    const data: LeadFormValues = {
      companyName,
      contactPerson,
      position: position || undefined,
      email: email || undefined,
      contactNo: contactNo || undefined,
      estimatedValue,
      status,
      source,
      assignedToName: assignedToName || undefined,
      address: address || undefined,
      notes: notes || undefined,
    };

    parsedRows.push({
      rowIndex: idx + 2, // Excel 1-based row number (row 1 is header)
      data,
      errors,
      isValid: errors.length === 0,
    });
  });

  return parsedRows;
}
