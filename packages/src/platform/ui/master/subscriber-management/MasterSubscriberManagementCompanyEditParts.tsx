"use client";

import {
  useMemo,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleOff,
  CreditCard,
  Database,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Folder,
  GitBranch,
  Info,
  Mail,
  MapPin,
  MoreVertical,
  Plus,
  Save,
  Search,
  Send,
  Tag,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Upload,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  MasterSubscriberManagementBranchStatusOptions,
  MasterSubscriberManagementActiveBranchStatus,
  MasterSubscriberManagementBranchTypeOptions,
  MasterSubscriberManagementCompanySections,
  MasterSubscriberManagementSubscriptionPlanOptions,
  MasterSubscriberManagementUserStatusOptions,
  type MasterSubscriberManagementSubscriptionBillingCycle,
  type MasterSubscriberManagementSubscriptionPlanOption,
  getMasterSubscriberManagementBranchAddHref,
  getMasterSubscriberManagementBranchEditHref,
  getMasterSubscriberManagementCompanyInformationEditHref,
  getMasterSubscriberManagementSectionHref,
  getMasterSubscriberManagementUserAddHref,
  getMasterSubscriberManagementUserEditHref,
  getMasterSubscriberManagementUserViewHref,
  MasterSubscriberManagementIndustryOptions,
} from "@gr8books/frontend/platform/constants/master/subscriber-management/MasterSubscriberManagementConstants";
import {
  FormatOnboardingReportDateLabel,
  GetSyncedReportEndDate,
  GetSyncedReportStartDate,
} from "@gr8books/frontend/platform/data/onboarding/OnboardingData";
import {
  DefaultPhilippineContactNumber,
  FormatPhilippineContactNumber,
  PhilippineContactNumberPlaceholder,
} from "@gr8books/frontend/shared/data/contact/ContactData";
import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";
import type {
  MasterSubscriberManagementBranchFormErrors,
  MasterSubscriberManagementBranchFormValues,
  MasterSubscriberManagementBranchRecord,
  MasterSubscriberManagementBranchStatus,
  MasterSubscriberManagementBranchType,
  MasterSubscriberManagementCompanyRecord,
  MasterSubscriberManagementCompanySection,
  MasterSubscriberManagementCompanyStatus,
  MasterSubscriberManagementInvoiceRecord,
  MasterSubscriberManagementTaxpayerType,
  MasterSubscriberManagementUserRecord,
  MasterSubscriberManagementUserStatus,
} from "@gr8books/frontend/platform/types/master/subscriber-management/MasterSubscriberManagementTypes";
import {
  MasterBranchStatusBadge,
  MasterBranchTypeBadge,
  MasterCompanyStatusBadge,
  MasterSubscriberIcon,
  MasterSubscriberInitialsAvatar,
  MasterUserStatusBadge,
} from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberManagementBadges";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import {
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

import { MasterSubscriberBranchPaginationStorageKey, MasterSubscriberBranchTableColumns } from "./MasterSubscriberManagementCompanyPage";
import { MasterSubscriberBranchDrawer } from "./MasterSubscriberManagementBranchParts";
import {
  Panel,
  CompactMetric,
  CompanyEditInputClassName,
  CompanyEditTextAreaClassName,
  CompanyEditField,
  CompanyEditTaxpayerTypeToggle,
  DetailRow,
  PaidBadge,
  createActionColumn,
  createBranchColumn,
} from "./MasterSubscriberManagementUiParts";
import {
  createFilterOptions,
  createCompanyInformationEditValues,
  createCompanyBranchRows,
  getSubscriptionPlanAmount,
} from "./MasterSubscriberManagementDataParts";

export function ChangeSubscriptionPlanDrawer({
  currentBillingCycle,
  currentPlanId,
  isOpen,
  onApply,
  onClose,
  onSelectBillingCycle,
  onSelectPlan,
  pendingBillingCycle,
  pendingPlanId,
}: {
  currentBillingCycle: MasterSubscriberManagementSubscriptionBillingCycle;
  currentPlanId: string;
  isOpen: boolean;
  onApply: () => void;
  onClose: () => void;
  onSelectBillingCycle: (billingCycle: MasterSubscriberManagementSubscriptionBillingCycle) => void;
  onSelectPlan: (planId: string) => void;
  pendingBillingCycle: MasterSubscriberManagementSubscriptionBillingCycle;
  pendingPlanId: string;
}) {
  const isCurrentSelection = currentPlanId === pendingPlanId && currentBillingCycle === pendingBillingCycle;

  return (
    <ModuleDrawer
      description="Select the subscription plan and billing cycle to apply to this company."
      eyebrow="Subscription plan"
      footer={
        <div className="flex flex-col justify-end gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-darknavy/10 bg-white px-4 text-sm font-bold text-darknavy/70 shadow-sm shadow-darknavy/5 transition hover:bg-skyblue/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel
          </button>
          <button
            type="button"
            disabled={isCurrentSelection}
            onClick={onApply}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[var(--skyblue)] bg-[var(--skyblue)] px-4 text-sm font-bold text-white shadow-sm shadow-[rgb(var(--skyblue-rgb)/0.18)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Apply Plan
          </button>
        </div>
      }
      isOpen={isOpen}
      maxWidthClassName="max-w-2xl"
      onClose={onClose}
      title="Change Plan"
    >
      <div className="grid gap-3 p-6">
        <div>
          <p className="mb-2 text-sm font-semibold text-darknavy/62">Billing Cycle</p>
          <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-darknavy/10 bg-white">
            {(["Monthly", "Yearly"] as const).map((billingCycle) => {
              const isSelected = pendingBillingCycle === billingCycle;

              return (
                <button
                  key={billingCycle}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectBillingCycle(billingCycle)}
                  className={joinClasses(
                    "h-11 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[rgb(var(--skyblue-rgb)/0.16)]",
                    billingCycle === "Yearly" && "border-l border-darknavy/10",
                    isSelected ? "bg-[var(--skyblue)] text-white" : "bg-white text-darknavy/70 hover:bg-skyblue/10",
                  )}
                >
                  {billingCycle}
                </button>
              );
            })}
          </div>
        </div>
        {MasterSubscriberManagementSubscriptionPlanOptions.map((plan) => {
          const isSelected = pendingPlanId === plan.id;
          const isCurrent = currentPlanId === plan.id;
          const displayedAmount = getSubscriptionPlanAmount(plan, pendingBillingCycle);

          return (
            <button
              key={plan.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectPlan(plan.id)}
              className={joinClasses(
                "rounded-lg border p-4 text-left shadow-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[rgb(var(--skyblue-rgb)/0.16)]",
                isSelected ? "border-[var(--skyblue)] bg-skyblue/10" : "border-darknavy/10 bg-white hover:bg-offwhite",
              )}
            >
              <span className="flex flex-wrap items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-base font-bold text-darknavy">{plan.name}</span>
                  <span className="mt-1 block text-sm font-semibold text-darknavy/62">{plan.description}</span>
                </span>
                <span className="text-right">
                  <span className="block text-sm font-bold text-darknavy">{displayedAmount}</span>
                  <span className="mt-1 block text-xs font-semibold uppercase text-darknavy/45">{pendingBillingCycle}</span>
                </span>
              </span>
              <span className="mt-3 grid gap-1 text-xs font-semibold text-darknavy/55 sm:grid-cols-2">
                <span>Monthly: {plan.monthlyAmount}</span>
                <span>Yearly: {plan.yearlyAmount}</span>
              </span>
              <span className="mt-4 flex flex-wrap gap-2">
                {isCurrent && currentBillingCycle === pendingBillingCycle ? (
                  <span className="rounded-md bg-emerald-500/14 px-2 py-1 text-xs font-bold text-emerald-700">Current</span>
                ) : null}
                {isSelected ? <span className="rounded-md bg-skyblue/14 px-2 py-1 text-xs font-bold text-blue-700">Selected</span> : null}
              </span>
            </button>
          );
        })}
      </div>
    </ModuleDrawer>
  );
}

const AllFilterValue = "All" as const;

export function BranchesSection({
  branchDrawerMode,
  branchId,
  company,
  recordId,
}: {
  branchDrawerMode?: "add" | "edit";
  branchId?: string;
  company: MasterSubscriberManagementCompanyRecord;
  recordId: string;
}) {
  const [branchSearch, setBranchSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<MasterSubscriberManagementBranchStatus | typeof AllFilterValue>(AllFilterValue);
  const [typeFilter, setTypeFilter] = useState<MasterSubscriberManagementBranchType | typeof AllFilterValue>(AllFilterValue);
  const [branchStatusOverrides, setBranchStatusOverrides] = useState<Record<string, MasterSubscriberManagementBranchStatus>>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  const [sorting, setSorting] = useState<SortingState>([{ id: "name", desc: false }]);
  const branches = useMemo(
    () =>
      createCompanyBranchRows(company).map((branch) => ({
        ...branch,
        status: branchStatusOverrides[branch.id] ?? branch.status,
      })),
    [branchStatusOverrides, company],
  );
  const activeBranches = branches.filter((branch) => branch.status === MasterSubscriberManagementActiveBranchStatus).length;
  const inactiveBranches = branches.length - activeBranches;
  const satelliteBranches = branches.filter((branch) => branch.type === "Satellite").length;
  const filteredBranches = useMemo(() => {
    const query = branchSearch.trim().toLowerCase();

    return branches.filter((branch) => {
      const matchesSearch = !query || branch.name.toLowerCase().includes(query) || branch.address.toLowerCase().includes(query);
      const matchesStatus = statusFilter === AllFilterValue || branch.status === statusFilter;
      const matchesType = typeFilter === AllFilterValue || branch.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [branches, branchSearch, statusFilter, typeFilter]);
  const columns = useMemo<ColumnDef<MasterSubscriberManagementBranchRecord>[]>(
    () =>
      MasterSubscriberBranchTableColumns.map((column) => {
        if (!("key" in column)) {
          return createActionColumn(column.label, column.className);
        }

        return createBranchColumn(column.key, column.label, column.className);
      }),
    [],
  );
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredBranches,
    columns,
    state: {
      pagination,
      sorting,
    },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  const selectedBranch = branchId ? branches.find((branch) => branch.id === branchId) : undefined;

  function resetFilters() {
    setBranchSearch("");
    setStatusFilter(AllFilterValue);
    setTypeFilter(AllFilterValue);
    table.setPageIndex(0);
  }

  function updateBranchSearch(value: string) {
    setBranchSearch(value);
    table.setPageIndex(0);
  }

  function updateBranchStatusFilter(status: MasterSubscriberManagementBranchStatus | typeof AllFilterValue) {
    setStatusFilter(status);
    table.setPageIndex(0);
  }

  function updateBranchTypeFilter(type: MasterSubscriberManagementBranchType | typeof AllFilterValue) {
    setTypeFilter(type);
    table.setPageIndex(0);
  }

  function updateBranchStatus(branch: MasterSubscriberManagementBranchRecord, status: MasterSubscriberManagementBranchStatus) {
    setBranchStatusOverrides((current) => ({
      ...current,
      [branch.id]: status,
    }));
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <CompactMetric icon={Building2} label="Total Branches" value={String(company.branchCount)} tone="blue" />
        <CompactMetric icon={GitBranch} label="Satellite Branches" value={String(satelliteBranches)} tone="purple" />
        <CompactMetric icon={CheckCircle2} label="Active Branches" value={String(activeBranches)} tone="emerald" />
        <CompactMetric icon={Building2} label="Inactive Branches" value={String(inactiveBranches)} tone="orange" />
        <CompactMetric icon={Users} label="Total Users Across Branches" value={String(company.userCount)} tone="purple" />
      </div>
      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm shadow-darknavy/5">
        <ModuleTable
          emptyDescription="Try a different branch name, status, or type."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No branches found"
          minWidthClassName="min-w-[64rem]"
          paginationLabel="branches"
          paginationStorageKey={MasterSubscriberBranchPaginationStorageKey}
          table={table}
          toolbar={
            <ModuleTableToolbar className="rounded-none border-x-0 border-t-0 shadow-none md:grid-cols-[minmax(20rem,1.6fr)_minmax(10rem,0.8fr)_minmax(10rem,0.8fr)_auto_auto]">
              <ModuleTableSearch
                label="Search branches"
                onChange={updateBranchSearch}
                placeholder="Search branch name, address..."
                value={branchSearch}
              />
              <ModuleTableFilterSelect
                label="Status"
                onChange={(value) => updateBranchStatusFilter(value as MasterSubscriberManagementBranchStatus | typeof AllFilterValue)}
                options={createFilterOptions(MasterSubscriberManagementBranchStatusOptions)}
                value={statusFilter}
              />
              <ModuleTableFilterSelect
                label="Branch Type"
                onChange={(value) => updateBranchTypeFilter(value as MasterSubscriberManagementBranchType | typeof AllFilterValue)}
                options={createFilterOptions(MasterSubscriberManagementBranchTypeOptions)}
                value={typeFilter}
              />
              <ModuleTableResetButton onClick={resetFilters}>Reset</ModuleTableResetButton>
              <Link
                href={getMasterSubscriberManagementBranchAddHref(recordId, company.id)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[var(--skyblue)] bg-[var(--skyblue)] px-4 text-sm font-semibold text-white shadow-sm shadow-[rgb(var(--skyblue-rgb)/0.18)] transition hover:opacity-90"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Branch
              </Link>
            </ModuleTableToolbar>
          }
          variant="embedded"
          renderRow={({ id, original }) => (
            <BranchTableRow
              key={id}
              branch={original}
              editHref={getMasterSubscriberManagementBranchEditHref(recordId, company.id, original.id)}
              onUpdateStatus={updateBranchStatus}
            />
          )}
        />
      </div>
      <MasterSubscriberBranchDrawer
        key={`${branchDrawerMode ?? "closed"}-${branchId ?? "add"}`}
        branch={selectedBranch}
        branches={branches}
        company={company}
        isOpen={Boolean(branchDrawerMode)}
        mode={branchDrawerMode ?? "add"}
        recordId={recordId}
      />
    </div>
  );
}

export function BranchTableRow({
  branch,
  editHref,
  onUpdateStatus,
}: {
  branch: MasterSubscriberManagementBranchRecord;
  editHref: string;
  onUpdateStatus: (branch: MasterSubscriberManagementBranchRecord, status: MasterSubscriberManagementBranchStatus) => void;
}) {
  const nextStatus =
    branch.status === MasterSubscriberManagementActiveBranchStatus ? "Inactive" : MasterSubscriberManagementActiveBranchStatus;

  return (
    <tr className="module-table-row">
      <td>
        <div className="flex items-center gap-3">
          <MasterSubscriberIcon tone={branch.tone} className="h-10 w-10" />
          <span>
            <span className="block font-bold text-darknavy">{branch.name}</span>
            <span className="mt-1 block">
              <MasterBranchTypeBadge type={branch.type} />
            </span>
          </span>
        </div>
      </td>
      <td className="font-semibold leading-6 text-darknavy/72">{branch.address}</td>
      <td className="font-bold text-darknavy">
        <span className="inline-flex items-center gap-2">
          <Users className="h-4 w-4 text-purple-600" aria-hidden="true" />
          {branch.users}
        </span>
      </td>
      <td>
        <MasterBranchStatusBadge status={branch.status} />
      </td>
      <td className="font-semibold text-darknavy/72">{branch.addedOn}</td>
      <td>
        <ModuleTableActions className="justify-center">
          <ModuleTableActionLink variant="edit" href={editHref} label={`Edit ${branch.name}`} />
          <ModuleTableActionButton
            variant={nextStatus === "Inactive" ? "inactive" : "active"}
            label={`Set as ${nextStatus}`}
            onClick={() => onUpdateStatus(branch, nextStatus)}
          />
        </ModuleTableActions>
      </td>
    </tr>
  );
}

export type CompanyInformationEditValues = {
  address: string;
  contactEmail: string;
  contactNumber: string;
  firstName: string;
  industry: string;
  industryOther: string;
  lastName: string;
  middleName: string;
  name: string;
  reportEndDate: string;
  reportStartDate: string;
  status: MasterSubscriberManagementCompanyRecord["status"];
  taxpayerType: MasterSubscriberManagementTaxpayerType;
  tin: string;
  website: string;
};

export type CompanyIndustryOption = (typeof MasterSubscriberManagementIndustryOptions)[number];

export function getCompanyInformationEditFormId(companyId: string) {
  return `master-subscriber-company-information-${companyId}-form`;
}

export function CompanyInformationEditSection({
  company,
  recordId,
}: {
  company: MasterSubscriberManagementCompanyRecord;
  recordId: string;
}) {
  const [values, setValues] = useState<CompanyInformationEditValues>(() => createCompanyInformationEditValues(company));
  const satelliteBranchCount = Math.max(company.branchCount - 1, 0);
  const viewHref = getMasterSubscriberManagementSectionHref(recordId, "company-information", company.id);
  const isIndividual = values.taxpayerType === "individual";
  const isOtherIndustry = values.industry === "Other";

  function updateField<Key extends keyof CompanyInformationEditValues>(field: Key, value: CompanyInformationEditValues[Key]) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateIndustry(value: string) {
    setValues((current) => ({
      ...current,
      industry: value,
      industryOther: value === "Other" ? current.industryOther : "",
    }));
  }

  function updateReportStartDate(value: string) {
    setValues((current) => ({
      ...current,
      reportEndDate: GetSyncedReportEndDate(value) || current.reportEndDate,
      reportStartDate: value,
    }));
  }

  function updateReportEndDate(value: string) {
    setValues((current) => ({
      ...current,
      reportEndDate: value,
      reportStartDate: GetSyncedReportStartDate(value) || current.reportStartDate,
    }));
  }

  return (
    <form className="grid gap-4" id={getCompanyInformationEditFormId(company.id)} onSubmit={(event) => event.preventDefault()}>
      <div className="grid gap-4 xl:grid-cols-3">
        <CompactMetric icon={MapPin} label="Total Branches" value={String(company.branchCount)} tone="emerald" />
        <CompactMetric icon={GitBranch} label="Satellite Branches" value={String(satelliteBranchCount)} tone="blue" />
        <CompactMetric icon={Users} label="Total Users" value={String(company.userCount)} tone="purple" />
      </div>
      <Panel title="Edit Company Information">
        <div className="grid gap-6">
          <div className="grid gap-4">
            <CompanyEditTaxpayerTypeToggle
              value={values.taxpayerType}
              onChange={(taxpayerType) => updateField("taxpayerType", taxpayerType)}
            />
            {isIndividual ? (
              <div className="grid gap-4 lg:grid-cols-3">
                <CompanyEditField label="Last Name">
                  <input
                    className={CompanyEditInputClassName}
                    name="lastName"
                    onChange={(event) => updateField("lastName", event.target.value)}
                    value={values.lastName ?? ""}
                  />
                </CompanyEditField>
                <CompanyEditField label="First Name">
                  <input
                    className={CompanyEditInputClassName}
                    name="firstName"
                    onChange={(event) => updateField("firstName", event.target.value)}
                    value={values.firstName ?? ""}
                  />
                </CompanyEditField>
                <CompanyEditField label="Middle Name">
                  <input
                    className={CompanyEditInputClassName}
                    name="middleName"
                    onChange={(event) => updateField("middleName", event.target.value)}
                    value={values.middleName ?? ""}
                  />
                </CompanyEditField>
              </div>
            ) : (
              <div className="grid gap-4">
                <CompanyEditField label="Company Name">
                  <input
                    className={CompanyEditInputClassName}
                    name="name"
                    onChange={(event) => updateField("name", event.target.value)}
                    value={values.name ?? ""}
                  />
                </CompanyEditField>
                <div className={joinClasses("grid gap-4", isOtherIndustry ? "md:grid-cols-2" : "md:grid-cols-1")}>
                  <CompanyEditField label="Industry">
                    <select
                      className={CompanyEditInputClassName}
                      name="industry"
                      onChange={(event) => updateIndustry(event.target.value)}
                      value={values.industry ?? ""}
                    >
                      <option value="">Select...</option>
                      {MasterSubscriberManagementIndustryOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </CompanyEditField>
                  {isOtherIndustry ? (
                    <CompanyEditField label="Please Specify">
                      <input
                        className={CompanyEditInputClassName}
                        name="industryOther"
                        onChange={(event) => updateField("industryOther", event.target.value)}
                        placeholder="Specify industry"
                        value={values.industryOther ?? ""}
                      />
                    </CompanyEditField>
                  ) : null}
                </div>
              </div>
            )}
            <div className="grid gap-4 lg:grid-cols-3">
              <CompanyEditField label="Contact Email">
                <input
                  className={CompanyEditInputClassName}
                  name="contactEmail"
                  onChange={(event) => updateField("contactEmail", event.target.value)}
                  type="email"
                  value={values.contactEmail ?? ""}
                />
              </CompanyEditField>
              <CompanyEditField label="Contact No.">
                <input
                  className={CompanyEditInputClassName}
                  inputMode="numeric"
                  maxLength={16}
                  name="contactNumber"
                  onChange={(event) => updateField("contactNumber", FormatPhilippineContactNumber(event.target.value))}
                  onFocus={() => {
                    if (!values.contactNumber) {
                      updateField("contactNumber", DefaultPhilippineContactNumber);
                    }
                  }}
                  placeholder={PhilippineContactNumberPlaceholder}
                  type="tel"
                  value={values.contactNumber ?? ""}
                />
              </CompanyEditField>
              <CompanyEditField label="TIN">
                <input
                  className={CompanyEditInputClassName}
                  inputMode="numeric"
                  maxLength={18}
                  name="tin"
                  onChange={(event) => updateField("tin", FormatTinNumber(event.target.value))}
                  placeholder="123-456-789-000000"
                  value={values.tin ?? ""}
                />
              </CompanyEditField>
            </div>
            <CompanyEditField label="Address">
              <textarea
                className={CompanyEditTextAreaClassName}
                name="address"
                onChange={(event) => updateField("address", event.target.value)}
                rows={5}
                value={values.address ?? ""}
              />
            </CompanyEditField>
            <div className="grid gap-4 md:grid-cols-2">
              <CompanyEditField label="Website">
                <input
                  className={CompanyEditInputClassName}
                  name="website"
                  onChange={(event) => updateField("website", event.target.value)}
                  type="url"
                  value={values.website ?? ""}
                />
              </CompanyEditField>
              <CompanyEditField label="Status">
                <select
                  className={CompanyEditInputClassName}
                  name="status"
                  onChange={(event) => updateField("status", event.target.value as MasterSubscriberManagementCompanyRecord["status"])}
                  value={values.status ?? MasterSubscriberManagementActiveBranchStatus}
                >
                  <option value={MasterSubscriberManagementActiveBranchStatus}>{MasterSubscriberManagementActiveBranchStatus}</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </CompanyEditField>
            </div>
            <DetailRow label="Date Added" value={company.dateAdded} />
          </div>
        </div>
      </Panel>
      <Panel title="Reporting Period" icon={CalendarDays}>
        <div className="grid gap-4 md:grid-cols-2">
          <CompanyEditField label="Reporting Year Start Date">
            <input
              className={CompanyEditInputClassName}
              name="reportStartDate"
              onChange={(event) => updateReportStartDate(event.target.value)}
              type="date"
              value={values.reportStartDate}
            />
          </CompanyEditField>
          <CompanyEditField label="Reporting Year End Date">
            <input
              className={CompanyEditInputClassName}
              name="reportEndDate"
              onChange={(event) => updateReportEndDate(event.target.value)}
              type="date"
              value={values.reportEndDate}
            />
          </CompanyEditField>
        </div>
      </Panel>
      <Panel title="Current Plan" icon={CreditCard}>
        <div className="grid gap-4 md:grid-cols-2">
          <DetailRow label="Plan Name" value={company.planName} />
          <DetailRow label="Billing Cycle" value={company.billingCycle} />
          <DetailRow label="Status" value={<MasterCompanyStatusBadge status={company.status} />} />
          <DetailRow label="Payment Status" value={<PaidBadge />} />
          <DetailRow label="Plan Start Date" value={company.planStartDate} />
          <DetailRow label="Next Renewal Date" value={`${company.nextRenewalDate} (${company.nextRenewalHelper})`} />
          <DetailRow label="Amount" value={company.amount} />
        </div>
      </Panel>
      <div className="flex flex-col justify-end gap-3 sm:flex-row">
        <Link
          href={viewHref}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-darknavy/10 bg-white px-4 text-sm font-semibold text-darknavy/70 shadow-sm shadow-darknavy/5 transition hover:bg-skyblue/10"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          Cancel
        </Link>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[var(--skyblue)] bg-[var(--skyblue)] px-4 text-sm font-semibold text-white shadow-sm shadow-[rgb(var(--skyblue-rgb)/0.18)] transition hover:opacity-90"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Changes
        </button>
      </div>
    </form>
  );
}
