"use client";

import { useState } from "react";
import { useWorkspaceInvitationAnswer } from "@gr8books/frontend/platform/hooks/app-shell/useWorkspaceInvitationAnswer";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function NotificationInvitationActions({ companyId, companyName }: { companyId: number; companyName: string }) {
	const { isPending, mutate } = useWorkspaceInvitationAnswer(companyId);
	const [isDeclineOpen, setIsDeclineOpen] = useState(false);

	return (
		<div className="ml-4 mt-2 flex gap-2">
			<button
				type="button"
				disabled={isPending}
				onClick={() => mutate("accept")}
				aria-label={`Accept invitation to ${companyName}`}
				className="rounded-md bg-darknavy px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-darknavy/90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
			>
				Accept
			</button>
			<button
				type="button"
				disabled={isPending}
				onClick={() => setIsDeclineOpen(true)}
				aria-label={`Decline invitation to ${companyName}`}
				className="rounded-md border border-darknavy/15 px-3 py-1.5 text-xs font-semibold text-darknavy transition hover:bg-darknavy/5 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
			>
				Decline
			</button>
			<AppDialog
				isOpen={isDeclineOpen}
				isPending={isPending}
				title="Decline invitation?"
				description={`You won't join ${companyName}. The admin will be told, and will need to invite you again if you change your mind.`}
				confirmLabel="Decline"
				pendingLabel="Declining..."
				tone="danger"
				onCancel={() => setIsDeclineOpen(false)}
				onConfirm={() => mutate("decline", { onSettled: () => setIsDeclineOpen(false) })}
			/>
		</div>
	);
}
