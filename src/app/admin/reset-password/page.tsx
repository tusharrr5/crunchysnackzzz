import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/admin/auth-forms";
import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Choose a new password" description="You're signed in from your reset link. Pick a new password below.">
      <ResetPasswordForm />
    </AuthCard>
  );
}
