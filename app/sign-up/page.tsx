import type { Metadata } from "next";
import { AuthPageLayout } from "@/components/auth-page-layout";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = {
  title: "Create account — CampusConnect",
  description:
    "Create a CampusConnect account with your campus email using Supabase email/password authentication.",
};

export default function SignUpPage() {
  return (
    <AuthPageLayout>
      <SignUpForm />
    </AuthPageLayout>
  );
}
