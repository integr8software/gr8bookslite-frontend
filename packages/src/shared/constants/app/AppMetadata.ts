import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { getDefaultAppOrigin } from "@gr8books/frontend/shared/constants/app/AppUrl";

const AppMetadataBase = new URL(getDefaultAppOrigin());

export const AppDescription =
	"Gr8Books Neo is cloud accounting and inventory software that unifies purchasing, sales, cash management, approvals, and financial reporting for growing businesses.";

export const AppKeywords = [
	"Gr8Books Neo",
	"cloud accounting software",
	"inventory management software",
	"business accounting system",
	"accounting software Philippines",
	"ERP software Philippines",
	"purchasing management software",
	"sales management software",
	"cash management software",
	"financial reporting software",
	"accounts payable software",
	"BIR accounting software",
] as const;
const AppMetaLogoPath = "/logo.png";
const AppIconVersion = "robot-large-20260601";

export const AppMetadata: Metadata = {
	metadataBase: AppMetadataBase,
	applicationName: AppName,
	title: `${AppName} | Cloud Accounting and Inventory Software`,
	description: AppDescription,
	keywords: [...AppKeywords],
	category: "business software",
	creator: AppName,
	publisher: AppName,
	referrer: "origin-when-cross-origin",
	manifest: "/manifest.webmanifest",
	icons: {
		icon: [
			{
				url: `/favicon.ico?v=${AppIconVersion}`,
				sizes: "16x16 32x32 48x48 64x64 128x128",
				type: "image/x-icon",
			},
			{
				url: `/favicon-16x16.png?v=${AppIconVersion}`,
				sizes: "16x16",
				type: "image/png",
			},
			{
				url: `/favicon-32x32.png?v=${AppIconVersion}`,
				sizes: "32x32",
				type: "image/png",
			},
			{
				url: `/favicon-48x48.png?v=${AppIconVersion}`,
				sizes: "48x48",
				type: "image/png",
			},
			{
				url: `/favicon-64x64.png?v=${AppIconVersion}`,
				sizes: "64x64",
				type: "image/png",
			},
			{
				url: `/favicon-128x128.png?v=${AppIconVersion}`,
				sizes: "128x128",
				type: "image/png",
			},
		],
		apple: [
			{
				url: `/apple-touch-icon.png?v=${AppIconVersion}`,
				sizes: "180x180",
				type: "image/png",
			},
		],
	},
	openGraph: {
		type: "website",
		locale: "en_PH",
		url: "/",
		siteName: AppName,
		title: `${AppName} | Cloud Accounting and Inventory Software`,
		description: AppDescription,
		images: [
			{
				url: AppMetaLogoPath,
				width: 928,
				height: 474,
				alt: `${AppName} logo`,
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: `${AppName} | Cloud Accounting and Inventory Software`,
		description: AppDescription,
		images: [AppMetaLogoPath],
	},
	other: {
		"msapplication-TileColor": "#ecf2ef",
		"msapplication-TileImage": "/logo/logo-150x150.png",
	},
};
