import { redirect } from "next/navigation";

export default function TeamLoginRedirect() {
  redirect("/login?next=/team/dashboard");
}
