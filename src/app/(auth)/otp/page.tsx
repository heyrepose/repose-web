import type { Metadata } from "next";
import { AuthRoute } from "@/components/auth/auth-route";

export const metadata: Metadata = {
  title: "Enter your code",
  robots: { index: false },
};

export default function OtpPage() {
  return <AuthRoute view="otp" />;
}
