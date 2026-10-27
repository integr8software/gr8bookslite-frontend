import { cookies } from "next/headers";
import { AppToaster } from "@gr8books/frontend/platform/ui/app-shell/AppToaster";
import { AppProviders } from "@gr8books/frontend/platform/ui/app-shell/AppProviders";
import { InitialAppTheme } from "@gr8books/frontend/platform/ui/app-shell/InitialAppTheme";
import { AppMetadata } from "@gr8books/frontend/shared/constants/app/AppMetadata";
import { AccountThemeCookieName } from "@gr8books/frontend/platform/constants/account/AccountThemeRoutes";
import type { AccountTheme } from "@gr8books/frontend/platform/types/account/AccountTypes";
import "./globals.css";

export const metadata = AppMetadata;

function ResolveInitialTheme(theme: string | undefined): AccountTheme {
	return theme === "midnight-dark" ? "midnight-dark" : "classic-light";
}

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const cookieStore = await cookies();
	const initialTheme = ResolveInitialTheme(
		cookieStore.get(AccountThemeCookieName)?.value,
	);

	return (
		<html
			lang="en"
			className="h-full antialiased"
			data-app-theme={initialTheme}
			data-scroll-behavior="smooth"
			suppressHydrationWarning
		>
			<body className="min-h-full flex flex-col">
				<InitialAppTheme />
				<AppProviders>
					{children}
					<AppToaster position="top-center" reverseOrder={false} />
				</AppProviders>
			</body>
		</html>
	);
}
