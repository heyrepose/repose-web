import type { Metadata } from "next";
import { AuthRoute } from "@/components/auth/auth-route";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  return <AuthRoute view="reset" />;
}
