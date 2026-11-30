import { redirect } from "next/navigation";

/** "Designers" is a brand index, not a category. Keeps old links working. */
export default function DesignersCategoryRedirect() {
  redirect("/designers");
}
