"use client";

import Link from "next/link";
import { ArrowUpRight, UserPlus } from "lucide-react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { LeadStatusStyles } from "../../constants/leads/LeadConstants";
import type { CrmDashboardRecentLead } from "../../types/dashboard/CrmDashboardTypes";
import type { LeadStatus } from "../../types/leads/LeadTypes";

interface RecentLeadsWidgetProps {
  leads: CrmDashboardRecentLead[];
}

export function RecentLeadsWidget({ leads }: RecentLeadsWidgetProps) {
  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3">
        <div>
          <h3 className="text-sm font-bold text-darknavy">Recent Inbound Inquiries</h3>
          <p className="text-xs text-darknavy/50">Latest prospective leads captured into CRM</p>
        </div>
        <Link
          href="/crm/commercial/leads"
          className="inline-flex items-center gap-1 text-xs font-semibold text-skyblue hover:underline"
        >
          <span>All Leads</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-darknavy/5 overflow-hidden rounded-xl border border-darknavy/10">
        {leads.length === 0 ? (
          <div className="p-6 text-center text-xs text-darknavy/50">
            No inbound leads registered yet.
          </div>
        ) : (
          leads.map((lead) => {
            const statusKey = (lead.status as LeadStatus) || "NEW";
            const badgeClass =
              LeadStatusStyles[statusKey] || "bg-blue-50 text-blue-700 border-blue-200";

            const formattedTime = new Date(lead.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            });

            return (
              <div
                key={lead.id}
                className="flex flex-col gap-2 p-3 transition hover:bg-offwhite/50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-darknavy/60">
                      {lead.leadNo}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.2 text-[10px] font-semibold ${badgeClass}`}
                    >
                      {lead.status}
                    </span>
                    <span className="rounded bg-darknavy/5 px-1.5 py-0.2 text-[10px] font-medium text-darknavy/60">
                      {lead.source}
                    </span>
                  </div>
                  <h4 className="mt-0.5 truncate text-xs font-bold text-darknavy">
                    {lead.companyName}
                  </h4>
                  <p className="truncate text-[11px] text-darknavy/60">
                    Contact: {lead.contactPerson}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="text-right">
                    <p className="text-xs font-bold text-darknavy">
                      {formatCurrency(lead.estimatedValue)}
                    </p>
                    <p className="text-[11px] text-darknavy/40">{formattedTime}</p>
                  </div>

                  <Link
                    href="/crm/commercial/leads"
                    className="rounded-lg border border-darknavy/15 bg-white px-2.5 py-1 text-xs font-semibold text-darknavy hover:bg-offwhite transition"
                  >
                    View
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
