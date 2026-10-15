import type { MetadataRoute } from "next";
import { AppManifest } from "@/app/src/shared/constants/app/AppManifest";

export default function manifest(): MetadataRoute.Manifest {
	return AppManifest;
}
