import type { Metadata } from "next";
import { AuthRoute } from "@/components/auth/auth-route";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return <AuthRoute view="forgot" />;
}
