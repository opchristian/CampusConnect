import { redirect } from "next/navigation";

/** Alias for Essentials request management — canonical route is `/essentials/requests`. */
export default function EssentialsInboxAliasPage() {
  redirect("/essentials/requests");
}
