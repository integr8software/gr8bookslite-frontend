import type { ReactNode } from "react";
import { LandingFooter } from "@/app/src/public-site/landing-page/ui/LandingFooter";
import { LandingNavigation } from "@/app/src/public-site/landing-page/ui/LandingNavigation";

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
