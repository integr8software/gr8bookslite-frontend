import Link from "next/link";
import { Bell, CheckCheck, History } from "lucide-react";
import type { MainNotification } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import type { MainNotificationTab } from "@gr8books/frontend/platform/types/app-shell/MainLayoutTypes";
import { getEmptyNotificationContent } from "@gr8books/frontend/platform/data/app-shell/main-layout/NotificationData";
import {
	AnnouncementSeverityBadgeClassNames,
	AnnouncementSeverityLabels,
} from "@gr8books/frontend/platform/constants/app-shell/AnnouncementConstants";
import { NotificationInvitationActions } from "./NotificationInvitationActions";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

type NotificationListProps = {
	hasMoreNotifications: boolean;
	notifications: MainNotification[];
	tab: MainNotificationTab;
	setNotificationSentinel: (node: HTMLDivElement | null) => void;
	onClose?: () => void;
	onMarkAsRead: (notificationId: string) => void;
};

export function NotificationList({
	hasMoreNotifications,
	notifications,
	tab,
	setNotificationSentinel,
	onClose,
	onMarkAsRead,
}: NotificationListProps) {
	const emptyContent = getEmptyNotificationContent(tab);
	const EmptyIcon = tab === "unread" ? CheckCheck : tab === "read" ? History : Bell;

	return (
		<div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-2">
			{notifications.length ? (
				<div className="grid gap-1">
					{notifications.map((notification) => {
						const itemProps = {
							onClick: () => {
								onMarkAsRead(notification.id);
								// Announcements have no destination, so keep the panel open.
								if (notification.href) onClose?.();
							},
							className: joinClasses(
								"block w-full rounded-md border border-transparent px-2.5 py-2 text-left transition hover:bg-skyblue/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35",
								!notification.isRead &&
									"border-skyblue/10 bg-skyblue/10",
							),
						};
						const content = (
							<div className="flex items-start gap-2">
								<span
									className={joinClasses(
										"mt-1 h-2 w-2 shrink-0 rounded-full",
										notification.isRead
											? "bg-darknavy/20"
											: "bg-skyblue shadow-[0_0_10px_rgb(var(--skyblue-rgb)/0.28)]",
									)}
								/>
								<span className="min-w-0 flex-1">
									{notification.tag ? (
										<span className="mb-0.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-darknavy/60">
											{notification.tag}
											{notification.severity ? (
												<span className={joinClasses("rounded px-1.5 py-px", AnnouncementSeverityBadgeClassNames[notification.severity])}>
													{AnnouncementSeverityLabels[notification.severity]}
												</span>
											) : null}
										</span>
									) : null}
									<span className="block text-[13px] font-semibold leading-[1.2rem] text-darknavy">
										{notification.title}
									</span>
									<span className="mt-0.5 block text-xs leading-[1.15rem] text-darknavy/62">
										{notification.body}
									</span>
									<span className="mt-1 block text-[11px] font-medium text-darknavy/45">
										{notification.time}
									</span>
								</span>
							</div>
						);
						if (notification.invitation) {
							return (
								<div key={notification.id} className={joinClasses("rounded-md border px-2.5 py-2", notification.isRead ? "border-transparent" : "border-skyblue/10 bg-skyblue/10")}>
									{content}
									<NotificationInvitationActions {...notification.invitation} />
								</div>
							);
						}
						return notification.href ? (
							<Link key={notification.id} href={notification.href} {...itemProps}>
								{content}
							</Link>
						) : (
							<button key={notification.id} type="button" {...itemProps}>
								{content}
							</button>
						);
					})}
					{hasMoreNotifications ? (
						<div
							ref={setNotificationSentinel}
							className="h-4"
							aria-hidden="true"
						/>
					) : null}
				</div>
			) : (
				<div className="flex min-h-48 flex-col items-center justify-center px-6 text-center">
					<EmptyIcon
						className="h-8 w-8 text-skyblue"
						aria-hidden="true"
					/>
					<p className="mt-3 text-sm font-semibold text-darknavy">
						{emptyContent.title}
					</p>
					<p className="mt-1 text-sm text-darknavy/55">
						{emptyContent.description}
					</p>
				</div>
			)}
		</div>
	);
}
