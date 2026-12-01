import type { Metadata } from "next";
import { AuthRoute } from "@/components/auth/auth-route";

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false },
};

export default function LoginPage() {
  return <AuthRoute view="login" />;
}
