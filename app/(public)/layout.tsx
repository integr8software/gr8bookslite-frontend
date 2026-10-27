import type { ReactNode } from "react";
import { LandingFooter } from "@gr8books/frontend/public-site/landing-page/ui/LandingFooter";
import { LandingNavigation } from "@gr8books/frontend/public-site/landing-page/ui/LandingNavigation";

export default function LandingPageLayout({
	children,
}: Readonly<{ children: ReactNode }>) {
	return (
		<>
			<LandingNavigation />
			{children}
			<LandingFooter />
		</>
	);
}
