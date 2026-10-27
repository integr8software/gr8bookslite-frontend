import type { MetadataRoute } from "next";
import { AppManifest } from "@gr8books/frontend/shared/constants/app/AppManifest";

export default function manifest(): MetadataRoute.Manifest {
	return AppManifest;
}
