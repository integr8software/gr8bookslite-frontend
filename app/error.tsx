"use client";

import { AnimatedErrorPage } from "@gr8books/frontend/shared/ui/feedback/AnimatedErrorPage";
import { useEffect } from "react";

export default function Error({
	error,
}: {
	error: Error & { digest?: string };
	reset?: () => void;
}) {
	useEffect(() => {
		console.error(error);
	}, [error]);

	return <AnimatedErrorPage variant="500" />;
}
