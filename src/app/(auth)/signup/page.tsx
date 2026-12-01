import type { Metadata } from "next";
import { AuthRoute } from "@/components/auth/auth-route";

export const metadata: Metadata = {
  title: "Sign up",
  robots: { index: false },
};

export default function SignupPage() {
  return <AuthRoute view="signup" />;
}
