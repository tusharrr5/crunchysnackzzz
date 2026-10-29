import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/admin/auth-forms";
import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Forgot your password?" description="Enter your admin email and we'll send you a secure reset link.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
