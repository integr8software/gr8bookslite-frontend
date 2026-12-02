"use client";

import { Copy, Eye, WalletCards } from "lucide-react";
import toast from "react-hot-toast";
import { getMasterPromotionViewHref } from "@gr8books/frontend/platform/constants/master/promotions/MasterPromotionConstants";
import { WorkspaceBillingSubscriptionHref } from "@gr8books/frontend/platform/constants/workspace/billing-and-subscription/WorkspaceBillingSubscriptionConstants";
import type { WorkspaceVouchersAndCouponsRecord } from "@gr8books/frontend/platform/types/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsTypes";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type WorkspaceVouchersAndCouponsRecordActionsProps = {
	record: WorkspaceVouchersAndCouponsRecord;
};

export function WorkspaceVouchersAndCouponsRecordActions({
	record,
}: WorkspaceVouchersAndCouponsRecordActionsProps) {
	return (
		<ModuleActionMenu
			label={`Open actions for ${record.promotionName}`}
			items={[
				{
					href: getMasterPromotionViewHref(record.promotionId),
					icon: Eye,
					label: "View promotion",
					type: "link",
				},
				{
					href: WorkspaceBillingSubscriptionHref,
					icon: WalletCards,
					label: "Use in billing",
					type: "link",
				},
				{
					icon: Copy,
					label: "Copy code",
					onSelect: () => {
						void copyPromotionCode(record.code);
					},
					type: "button",
				},
			]}
		/>
	);
}

async function copyPromotionCode(code: string) {
	if (typeof navigator === "undefined" || !navigator.clipboard) {
		toast.error("Clipboard is unavailable.");
		return;
	}

	try {
		await navigator.clipboard.writeText(code);
		toast.success(`${code} copied.`);
	} catch (caughtError) {
		toast.error(getApiErrorMessage(caughtError, "Unable to copy code."));
	}
}
