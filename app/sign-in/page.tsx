import type { Metadata } from "next";
import { AuthPageLayout } from "@/components/auth-page-layout";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Sign in — CampusConnect",
  description:
    "Sign in to CampusConnect with your campus email using Supabase email/password authentication.",
};

export default function SignInPage() {
  return (
    <AuthPageLayout>
      <SignInForm />
    </AuthPageLayout>
  );
}
