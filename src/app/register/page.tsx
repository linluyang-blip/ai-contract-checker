import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
import RedirectIfLoggedIn from "@/components/RedirectIfLoggedIn";

export const metadata: Metadata = { title: "註冊｜AI 合約審查器" };

export default function RegisterPage() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfLoggedIn />
      </Suspense>
      <AuthForm mode="register" />
    </>
  );
}
