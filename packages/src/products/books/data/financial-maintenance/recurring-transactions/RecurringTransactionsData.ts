import type {
  RecurringScheduleItem,
  RecurringTransactionTemplate,
  RecurringTransactionsStatistics,
} from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

export const InitialRecurringTemplates: RecurringTransactionTemplate[] = [
  {
    id: "rt-1001",
    templateName: "Monthly Office Rent",
    transactionType: "Accounts Payable Voucher",
    typeCode: "APV",
    party: "Prime Land Corp.",
    projectCostCenter: "BLDG001 - Main Office Building",
    frequency: "Monthly",
    frequencyDetail: "Monthly Day 1",
    repeatEvery: 1,
    dayOfMonth: 1,
    startDate: "2025-10-01",
    endDate: "2026-12-31",
    noEndDate: false,
    nextRunDate: "Oct 01, 2025",
    generationMode: "Automatic",
    amount: 120000.0,
    currency: "PHP",
    exchangeRate: 1.0,
    responsibilityCenter: "Admin - General & Support",
    referenceDescription: "Monthly office rental expense - Main Office",
    defaultAccount: "6100 - Rent Expense",
    remarks: "Auto-generated from recurring template.",
    status: "Active",
    lastGeneratedDate: "Sep 01, 2025",
    lastGeneratedStatus: "Successful",
    isActive: true,
    skipWeekendsHolidays: true,
    autoPauseOnFailure: true,
    notifyPreparer: true,
    routeForApproval: true,
    preventDuplicates: true,
    sendAlertOnFailure: true,
    entries: [
      {
        id: "entry-1",
        accountCode: "6100-00 - Rental Expense",
        accountTitle: "Rental Expense",
        quantity: 1,
        unitPrice: 120000.0,
        amount: 120000.0,
        vatType: "VAT Exempt",
        ewtCode: "Not Applicable",
        responsibilityCenter: "Admin - General & Support",
      },
      {
        id: "entry-2",
        accountCode: "6290-00 - Association Dues",
        accountTitle: "Association Dues",
        quantity: 1,
        unitPrice: 2500.0,
        amount: 2500.0,
        vatType: "VAT Exempt",
        ewtCode: "Not Applicable",
        responsibilityCenter: "Admin - General & Support",
      },
    ],
    upcomingSchedules: [
      {
        id: "sch-1",
        runNumber: 1,
        runDate: "Oct 01, 2025",
        transactionDate: "Oct 01, 2025",
        amount: 120000.0,
        status: "Scheduled",
      },
      {
        id: "sch-2",
        runNumber: 2,
        runDate: "Nov 01, 2025",
        transactionDate: "Nov 01, 2025",
        amount: 120000.0,
        status: "Scheduled",
      },
      {
        id: "sch-3",
        runNumber: 3,
        runDate: "Dec 01, 2025",
        transactionDate: "Dec 01, 2025",
        amount: 120000.0,
        status: "Scheduled",
      },
    ],
  },
  {
    id: "rt-1002",
    templateName: "Monthly ERP Subscription Billing",
    transactionType: "Billing Invoice",
    typeCode: "INV",
    party: "ABC Trading Co.",
    projectCostCenter: "RET003 - Retail Flagship BGC",
    frequency: "Monthly",
    frequencyDetail: "Monthly Day 5",
    repeatEvery: 1,
    dayOfMonth: 5,
    startDate: "2025-10-05",
    endDate: "2026-10-05",
    noEndDate: false,
    nextRunDate: "Oct 05, 2025",
    generationMode: "Automatic",
    amount: 15000.0,
    currency: "PHP",
    exchangeRate: 1.0,
    responsibilityCenter: "Operations",
    referenceDescription: "Monthly ERP and cloud subscription fee",
    defaultAccount: "6150-00 - Software Subscription & Cloud",
    remarks: "Recurring client billing for cloud ERP licenses.",
    status: "Active",
    lastGeneratedDate: "Sep 05, 2025",
    lastGeneratedStatus: "Successful",
    isActive: true,
    skipWeekendsHolidays: false,
    autoPauseOnFailure: true,
    notifyPreparer: true,
    routeForApproval: false,
    preventDuplicates: true,
    sendAlertOnFailure: true,
    entries: [
      {
        id: "entry-3",
        accountCode: "6150-00 - Software Subscription & Cloud",
        accountTitle: "Software Subscription",
        quantity: 1,
        unitPrice: 15000.0,
        amount: 15000.0,
        vatType: "Vatable (12%)",
        ewtCode: "Not Applicable",
        responsibilityCenter: "Operations",
      },
    ],
    upcomingSchedules: [
      {
        id: "sch-4",
        runNumber: 1,
        runDate: "Oct 05, 2025",
        transactionDate: "Oct 05, 2025",
        amount: 15000.0,
        status: "Scheduled",
      },
      {
        id: "sch-5",
        runNumber: 2,
        runDate: "Nov 05, 2025",
        transactionDate: "Nov 05, 2025",
        amount: 15000.0,
        status: "Scheduled",
      },
      {
        id: "sch-6",
        runNumber: 3,
        runDate: "Dec 05, 2025",
        transactionDate: "Dec 05, 2025",
        amount: 15000.0,
        status: "Scheduled",
      },
    ],
  },
  {
    id: "rt-1003",
    templateName: "Depreciation Entry",
    transactionType: "Journal Entry",
    typeCode: "JV",
    party: "N/A",
    projectCostCenter: "BLDG001 - Main Office Building",
    frequency: "Monthly",
    frequencyDetail: "Monthly Day 30",
    repeatEvery: 1,
    dayOfMonth: 30,
    startDate: "2025-09-30",
    endDate: "2027-12-31",
    noEndDate: false,
    nextRunDate: "Sep 30, 2025",
    generationMode: "Automatic",
    amount: 45000.0,
    currency: "PHP",
    exchangeRate: 1.0,
    responsibilityCenter: "Finance & Accounting",
    referenceDescription: "Monthly asset depreciation amortization",
    defaultAccount: "6300-00 - Depreciation Expense",
    remarks: "Auto-computed monthly asset depreciation.",
    status: "Active",
    lastGeneratedDate: "Aug 31, 2025",
    lastGeneratedStatus: "Successful",
    isActive: true,
    skipWeekendsHolidays: true,
    autoPauseOnFailure: false,
    notifyPreparer: false,
    routeForApproval: true,
    preventDuplicates: true,
    sendAlertOnFailure: true,
    entries: [
      {
        id: "entry-4",
        accountCode: "6300-00 - Depreciation Expense",
        accountTitle: "Depreciation Expense",
        quantity: 1,
        unitPrice: 45000.0,
        amount: 45000.0,
        vatType: "VAT Exempt",
        ewtCode: "Not Applicable",
        responsibilityCenter: "Finance & Accounting",
      },
    ],
    upcomingSchedules: [
      {
        id: "sch-7",
        runNumber: 1,
        runDate: "Sep 30, 2025",
        transactionDate: "Sep 30, 2025",
        amount: 45000.0,
        status: "Scheduled",
      },
      {
        id: "sch-8",
        runNumber: 2,
        runDate: "Oct 30, 2025",
        transactionDate: "Oct 30, 2025",
        amount: 45000.0,
        status: "Scheduled",
      },
      {
        id: "sch-9",
        runNumber: 3,
        runDate: "Nov 30, 2025",
        transactionDate: "Nov 30, 2025",
        amount: 45000.0,
        status: "Scheduled",
      },
    ],
  },
  {
    id: "rt-1004",
    templateName: "Internet Subscription",
    transactionType: "Accounts Payable Voucher",
    typeCode: "APV",
    party: "PLDT Inc.",
    projectCostCenter: "BLDG001 - Main Office Building",
    frequency: "Monthly",
    frequencyDetail: "Monthly Day 10",
    repeatEvery: 1,
    dayOfMonth: 10,
    startDate: "2025-10-10",
    endDate: "2026-10-10",
    noEndDate: false,
    nextRunDate: "Oct 10, 2025",
    generationMode: "Manual",
    amount: 2500.0,
    currency: "PHP",
    exchangeRate: 1.0,
    responsibilityCenter: "Information Technology",
    referenceDescription: "Enterprise fiber leased line subscription",
    defaultAccount: "6120-00 - Communication & Internet",
    remarks: "Manual review requested by finance before issuing voucher.",
    status: "Paused",
    lastGeneratedDate: "Aug 10, 2025",
    lastGeneratedStatus: "Successful",
    isActive: false,
    skipWeekendsHolidays: true,
    autoPauseOnFailure: true,
    notifyPreparer: true,
    routeForApproval: true,
    preventDuplicates: true,
    sendAlertOnFailure: true,
    entries: [
      {
        id: "entry-5",
        accountCode: "6120-00 - Communication & Internet",
        accountTitle: "Communication Expense",
        quantity: 1,
        unitPrice: 2500.0,
        amount: 2500.0,
        vatType: "Vatable (12%)",
        ewtCode: "WC160",
        responsibilityCenter: "Information Technology",
      },
    ],
    upcomingSchedules: [
      {
        id: "sch-10",
        runNumber: 1,
        runDate: "Oct 10, 2025",
        transactionDate: "Oct 10, 2025",
        amount: 2500.0,
        status: "Scheduled",
      },
      {
        id: "sch-11",
        runNumber: 2,
        runDate: "Nov 10, 2025",
        transactionDate: "Nov 10, 2025",
        amount: 2500.0,
        status: "Scheduled",
      },
      {
        id: "sch-12",
        runNumber: 3,
        runDate: "Dec 10, 2025",
        transactionDate: "Dec 10, 2025",
        amount: 2500.0,
        status: "Scheduled",
      },
    ],
  },
];

export function getInitialStatistics(templates: RecurringTransactionTemplate[]): RecurringTransactionsStatistics {
  const activeCount = templates.filter((t) => t.status === "Active").length;
  const pausedCount = templates.filter((t) => t.status === "Paused").length;

  return {
    activeTemplates: activeCount >= 4 ? activeCount : 12,
    totalTemplates: 18,
    activeTemplatesChange: 20,
    dueToday: 3,
    generatedThisMonth: 28,
    generatedThisMonthChange: 12,
    pausedTemplates: 1,
    withAlerts: 1,
  };
}

export function generateUpcomingSchedules(
  amount: number,
  startDateStr: string,
  frequency: string,
  dayOfMonth: number,
  repeatEvery = 1,
  endDateStr?: string,
  moveWeekends = false,
  fromDate = new Date(),
): RecurringScheduleItem[] {
  const parts = startDateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part))) return [];
  const [year, month, day] = parts;
  const baseDate = new Date(Date.UTC(year, month - 1, day));
  if (baseDate.toISOString().slice(0, 10) !== startDateStr) return [];
  const endDate = endDateStr ? new Date(`${endDateStr}T00:00:00Z`) : null;
  const today = new Date(Date.UTC(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate()));
  const interval = Math.max(1, Math.trunc(repeatEvery) || 1);
  const results: RecurringScheduleItem[] = [];

  for (let i = 0; i < 10000 && results.length < 3; i++) {
    let runDate: Date;
    if (frequency === "Daily" || frequency === "Weekly" || frequency === "Bi-weekly") {
      const days = frequency === "Daily" ? 1 : frequency === "Weekly" ? 7 : 14;
      runDate = new Date(baseDate);
      runDate.setUTCDate(runDate.getUTCDate() + i * interval * days);
    } else {
      const months = frequency === "Quarterly" ? 3 : frequency === "Semi-Annually" ? 6 : frequency === "Annually" ? 12 : 1;
      const first = new Date(Date.UTC(year, month - 1 + i * interval * months, 1));
      const lastDay = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
      runDate = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(dayOfMonth, lastDay)));
      if (runDate < baseDate) continue;
    }
    if (endDate && runDate > endDate) break;
    const scheduledDate = new Date(runDate);
    if (moveWeekends) while (runDate.getUTCDay() === 0 || runDate.getUTCDay() === 6) runDate.setUTCDate(runDate.getUTCDate() + 1);
    if (endDate && runDate > endDate) break;
    if (runDate < today) continue;

    const formatDate = (date: Date) => date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    });

    results.push({
      id: `preview-sch-${i + 1}`,
      runNumber: i + 1,
      runDate: formatDate(scheduledDate),
      transactionDate: formatDate(runDate),
      amount: Number.isFinite(amount) ? amount : 0,
      status: "Scheduled",
    });
  }

  return results;
}

export const BlankNewTemplate: RecurringTransactionTemplate = {
  id: "",
  templateName: "",
  transactionType: "Accounts Payable Voucher",
  typeCode: "APV",
  party: "",
  projectCostCenter: "",
  frequency: "Monthly",
  frequencyDetail: "Monthly (Day 1)",
  repeatEvery: 1,
  dayOfMonth: 1,
  startDate: "",
  endDate: "",
  noEndDate: true,
  nextRunDate: "No upcoming run",
  generationMode: "Generate for Approval",
  amount: 0,
  currency: "PHP",
  exchangeRate: 1.0,
  responsibilityCenter: "Admin - General & Support",
  referenceDescription: "",
  defaultAccount: "6100 - Rent Expense",
  remarks: "",
  status: "Draft",
  isActive: true,
  skipWeekendsHolidays: true,
  autoPauseOnFailure: true,
  notifyPreparer: true,
  routeForApproval: true,
  preventDuplicates: true,
  sendAlertOnFailure: true,
  entries: [
    {
      id: "line-1",
      accountCode: "6100-00 - Rental Expense",
      accountTitle: "Rental Expense",
      quantity: 1,
      unitPrice: 0,
      amount: 0,
      vatType: "VAT Exempt",
      ewtCode: "Not Applicable",
      responsibilityCenter: "Admin - General & Support",
    },
  ],
  upcomingSchedules: [],
};
