"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import { resolveLocalStorageUrl } from "@gr8books/frontend/shared/utils/storage-url.util";

type ImageSwatchProps = {
	children?: ReactNode;
	className: string;
	imageUrl?: string;
	imageFit?: "cover" | "contain";
};

export function ImageSwatch({
	children,
	className,
	imageUrl,
	imageFit = "cover",
}: ImageSwatchProps) {
	return (
		<span
			aria-hidden="true"
			className={joinClasses(
				"relative flex shrink-0 items-center justify-center overflow-hidden text-darknavy",
				className,
			)}
		>
			{imageUrl ? (
				<Image
					src={resolveLocalStorageUrl(imageUrl) ?? imageUrl}
					alt=""
					fill
					fetchPriority="high"
					loading="eager"
					preload
					sizes="36px"
					unoptimized
					className={joinClasses(
						"absolute inset-0 h-full w-full",
						imageFit === "contain" ? "object-contain" : "object-cover",
					)}
				/>
			) : (
				children
			)}
		</span>
	);
}
