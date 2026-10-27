import { UserCircle } from "lucide-react";
import type { MainTopbarUser } from "@gr8books/frontend/platform/types/app-shell/MainTopbarTypes";
import { ImageSwatch } from "../identity/ImageSwatch";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

type UserAvatarProps = {
	currentUser: MainTopbarUser;
	className: string;
};

export function UserAvatar({ currentUser, className }: UserAvatarProps) {
	if (currentUser.profileImageUrl) {
		return (
			<ImageSwatch
				imageUrl={currentUser.profileImageUrl}
				className={joinClasses("rounded-full", className)}
			/>
		);
	}

	return (
		<span
			className={joinClasses(
				"flex shrink-0 items-center justify-center rounded-full bg-skyblue/25 text-darknavy",
				className,
			)}
		>
			<UserCircle className="h-5 w-5" aria-hidden="true" />
		</span>
	);
}
