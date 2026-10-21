"use client";

import { useState } from "react";

const currentDate = new Date();

function toDateInput(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function useReportPage(section: string) {
  const [report, setReport] = useState("");
  const [reportType, setReportType] = useState("Summary");
  const [periodType, setPeriodType] = useState("Monthly");
  const [year, setYear] = useState(String(currentDate.getFullYear()));
  const [month, setMonth] = useState(String(currentDate.getMonth()));
  const [dateFrom, setDateFrom] = useState(toDateInput(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)));
  const [dateTo, setDateTo] = useState(toDateInput(currentDate));
  const [preview, setPreview] = useState(false);

  function changeReport(nextReport: string) {
    setReport(nextReport);
    setPreview(false);
  }

  function changePeriod(nextPeriod: string) {
    setPeriodType(nextPeriod);
    const selectedYear = Number(year);
    const selectedMonth = Number(month);

    if (nextPeriod === "Monthly") {
      setDateFrom(toDateInput(new Date(selectedYear, selectedMonth, 1)));
      setDateTo(toDateInput(new Date(selectedYear, selectedMonth + 1, 0)));
    } else if (nextPeriod === "Yearly") {
      setDateFrom(toDateInput(new Date(selectedYear, 0, 1)));
      setDateTo(toDateInput(new Date(selectedYear, 11, 31)));
    }
  }

  function changeMonth(nextMonth: string) {
    setMonth(nextMonth);

    if (periodType === "Monthly") {
      const selectedMonth = Number(nextMonth);
      const selectedYear = Number(year);
      setDateFrom(toDateInput(new Date(selectedYear, selectedMonth, 1)));
      setDateTo(toDateInput(new Date(selectedYear, selectedMonth + 1, 0)));
    }
  }

  async function exportReport() {
    const ExcelJS = (await import("exceljs")).default;
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Report Criteria");

    sheet.addRows([
      ["Type", section],
      ["Report", report],
      ["Report Type", reportType],
      ["Period Type", periodType],
      ["Year", year],
      ["Month", new Date(Number(year), Number(month)).toLocaleString("en", { month: "long" })],
      ["Date From", dateFrom],
      ["Date To", dateTo],
    ]);
    sheet.getColumn(1).width = 20;
    sheet.getColumn(2).width = 36;

    const bytes = await workbook.xlsx.writeBuffer();
    const url = URL.createObjectURL(
      new Blob([bytes as BlobPart], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${(report || "report").toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}.xlsx`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return {
    report,
    reportType,
    periodType,
    year,
    month,
    dateFrom,
    dateTo,
    preview,
    changeReport,
    setReportType,
    changePeriod,
    setYear,
    changeMonth,
    setDateFrom,
    setDateTo,
    showPreview: () => setPreview(true),
    exportReport,
  };
}
