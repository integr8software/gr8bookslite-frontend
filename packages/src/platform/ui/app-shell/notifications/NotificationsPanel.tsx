"use client";

import { Bell, CheckCheck, X } from "lucide-react";
import type { MainNotification } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import type { MainNotificationTab } from "@gr8books/frontend/platform/types/app-shell/MainLayoutTypes";
import { NotificationList } from "./NotificationList";
import { NotificationTabs } from "./NotificationTabs";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import { useIncrementalVisibleCount } from "@gr8books/frontend/platform/hooks/app-shell/useIncrementalVisibleCount";

const NotificationInitialCount = 8;
const NotificationBatchSize = 8;

type NotificationsPanelProps = {
	notifications: MainNotification[];
	tab: MainNotificationTab;
	unreadCount: number;
	className?: string;
	onClose?: () => void;
	onMarkAllAsRead: () => void;
	onMarkAsRead: (notificationId: string) => void;
	onTabChange: (tab: MainNotificationTab) => void;
};

export function NotificationsPanel({
	notifications,
	tab,
	unreadCount,
	className,
	onClose,
	onMarkAllAsRead,
	onMarkAsRead,
	onTabChange,
}: NotificationsPanelProps) {
	const [
		notificationVisibleCount,
		hasMoreNotifications,
		setNotificationSentinel,
	] = useIncrementalVisibleCount(
		notifications.length,
		NotificationInitialCount,
		NotificationBatchSize,
		true,
		"120px 0px",
	);
	const visibleNotifications = notifications.slice(
		0,
		notificationVisibleCount,
	);

	return (
		<section
			className={joinClasses(
				"flex h-full min-h-0 flex-col overflow-hidden border border-darknavy/10 bg-white shadow-[0_24px_70px_rgba(33,39,56,0.16)]",
				className,
			)}
			aria-label="Notifications"
		>
			<div className="flex items-center justify-between gap-2 border-b border-darknavy/10 px-4 py-3">
				<div className="flex min-w-0 items-center gap-2">
					<Bell
						className="h-4 w-4 shrink-0 text-darknavy/60"
						aria-hidden="true"
					/>
					<h2 className="truncate text-sm font-semibold text-darknavy">
						Notifications
					</h2>
					{unreadCount > 0 ? (
						<span className="theme-accent-contrast-text rounded bg-skyblue px-2 py-0.5 text-xs font-semibold !text-[var(--skyblue-contrast)]">
							{unreadCount}
						</span>
					) : null}
				</div>

				<div className="flex shrink-0 items-center gap-1">
					<button
						type="button"
						onClick={onMarkAllAsRead}
						disabled={unreadCount === 0}
						aria-label="Mark all notifications as read"
						className="flex h-7 items-center gap-1 rounded-md px-1.5 text-xs font-semibold text-darknavy/65 transition hover:bg-skyblue/10 hover:text-darknavy disabled:cursor-not-allowed disabled:text-darknavy/30 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
					>
						<CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
						<span className="hidden sm:inline">Mark all as read</span>
					</button>

					{onClose ? (
						<button
							type="button"
							onClick={onClose}
							aria-label="Close notifications"
							className="flex h-7 w-7 items-center justify-center rounded-md text-darknavy/55 transition hover:bg-darknavy/5 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
						>
							<X className="h-4 w-4" aria-hidden="true" />
						</button>
					) : null}
				</div>
			</div>

			<NotificationTabs activeTab={tab} onTabChange={onTabChange} />

			<NotificationList
				hasMoreNotifications={hasMoreNotifications}
				notifications={visibleNotifications}
				tab={tab}
				setNotificationSentinel={setNotificationSentinel}
				onClose={onClose}
				onMarkAsRead={onMarkAsRead}
			/>
		</section>
	);
}
