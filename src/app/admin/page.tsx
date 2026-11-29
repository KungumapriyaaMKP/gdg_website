import { redirect } from "next/navigation";

/** `/admin` has no content of its own; send visitors to the sign-in entry point. */
export default function AdminIndexPage() {
  redirect("/admin/login");
}
