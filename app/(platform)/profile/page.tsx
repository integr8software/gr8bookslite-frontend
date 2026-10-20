import { redirect } from "next/navigation";
import { ProfileHref } from "@/app/src/platform/account/constants/AccountConstants";

export default function Page() {
  redirect(ProfileHref);
}
