import { redirect } from "next/navigation";
import { ProfileHref } from "@gr8books/platform/constants/account/AccountConstants";

export default function Page() {
  redirect(ProfileHref);
}
