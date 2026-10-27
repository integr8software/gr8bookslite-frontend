import {
	formatWorkspaceVouchersAndCouponsDate,
	formatWorkspaceVouchersAndCouponsExpiry,
	formatWorkspaceVouchersAndCouponsValue,
} from "@gr8books/frontend/platform/data/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsData";
import type { WorkspaceVouchersAndCouponsRecord } from "@gr8books/frontend/platform/types/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsTypes";
import { MasterPromotionStatusBadge } from "@gr8books/frontend/platform/ui/master/promotions/MasterPromotionBadges";
import { MasterSubscriberPromotionStatusBadge } from "@gr8books/frontend/platform/ui/master/subscriber-promotions/MasterSubscriberPromotionBadges";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { WorkspaceVouchersAndCouponsRecordActions } from "@gr8books/frontend/platform/ui/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsRecordActions";

type WorkspaceVouchersAndCouponsTableRowProps = {
	record: WorkspaceVouchersAndCouponsRecord;
};

export function WorkspaceVouchersAndCouponsTableRow({
	record,
}: WorkspaceVouchersAndCouponsTableRowProps) {
	return (
		<tr className="module-table-row">
			<td className="px-4 py-4">
				<div className="min-w-0">
					<p className="truncate text-sm font-semibold text-darknavy">
						{record.subscriberName}
					</p>
					<p className="mt-1 truncate text-sm text-darknavy/50">
						{record.ownerName}
					</p>
					<p className="mt-1 text-xs font-semibold uppercase tracking-wide text-darknavy/38">
						{record.planName}
					</p>
				</div>
			</td>
			<td className="px-4 py-4">
				<p className="line-clamp-2 text-sm font-semibold text-darknavy">
					{record.promotionName}
				</p>
				<p className="mt-1 text-xs font-semibold uppercase tracking-wide text-darknavy/38">
					{record.code}
				</p>
				<p className="mt-1 text-xs font-medium text-darknavy/45">
					Assigned {formatWorkspaceVouchersAndCouponsDate(record.assignedAt)}
				</p>
			</td>
			<td className="px-4 py-4">
				<span
					className={joinClasses(
						"inline-flex w-fit rounded-md px-2.5 py-1 text-xs font-semibold ring-1",
						getPromotionTypeClassName(record.type),
					)}
				>
					{record.type}
				</span>
			</td>
			<td className="px-4 py-4 text-sm font-semibold text-darknavy">
				{formatWorkspaceVouchersAndCouponsValue(record)}
			</td>
			<td className="px-4 py-4">
				<div className="grid gap-2">
					<MasterSubscriberPromotionStatusBadge status={record.status} />
					{record.invoiceNo ? (
						<p className="text-xs font-medium text-darknavy/45">
							{record.invoiceNo}
						</p>
					) : null}
				</div>
			</td>
			<td className="px-4 py-4">
				<div className="grid gap-2">
					<MasterPromotionStatusBadge status={record.masterStatus} />
					{record.canApply ? (
						<p className="text-xs font-semibold text-emerald-600">
							Ready for billing
						</p>
					) : null}
				</div>
			</td>
			<td className="px-4 py-4 text-sm font-semibold text-darknavy">
				{formatWorkspaceVouchersAndCouponsExpiry(record.expiresAt)}
			</td>
			<td className="px-4 py-4">
				<WorkspaceVouchersAndCouponsRecordActions record={record} />
			</td>
		</tr>
	);
}

function getPromotionTypeClassName(
	type: WorkspaceVouchersAndCouponsRecord["type"],
) {
	switch (type) {
		case "Coupon":
			return "bg-skyblue/12 text-darknavy ring-skyblue/25";
		case "Voucher":
			return "bg-citron/35 text-darknavy ring-citron/50";
	}
}
